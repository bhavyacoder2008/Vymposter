import { randomInt } from 'node:crypto';
import { transaction } from '../db/transaction.js';
import * as participants from '../repositories/participant.repository.js';
import * as rooms from '../repositories/room.repository.js';
import { ApiError } from '../utils/ApiError.js';
import { roomView } from '../views/room.view.js';
import { requireSession } from './session.service.js';

const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const maxHumans = 8;

function generateInviteCode() {
  return Array.from({ length: 6 }, () => alphabet[randomInt(alphabet.length)]).join('');
}

function alreadySeated() {
  return new ApiError(409, 'ALREADY_IN_ROOM', 'Leave your current room before joining another.');
}

function roomNotFound() {
  return new ApiError(404, 'ROOM_NOT_FOUND', 'Room not found or expired.');
}

function requireLobby(room) {
  if (room.status !== 'lobby') {
    throw new ApiError(409, 'ROOM_CLOSED', 'The lobby is closed.');
  }
}

function requireHost({ room, me }) {
  if (room.host_id !== me.id) {
    throw new ApiError(403, 'HOST_ONLY', 'Only the host can do that.');
  }
}

async function addHuman(client, roomId, sessionId, displayName) {
  const playerId = await participants.insertHuman(client, roomId, sessionId, displayName);
  if (!playerId) {
    throw new ApiError(409, 'NAME_TAKEN', 'That name is already in use in this room.');
  }
  return playerId;
}

async function loadRoom(client, sessionId, code, { joining = false } = {}) {
  // Read the roster after locking the room so the last seat can only be claimed once.
  const room = await rooms.lockRoom(client, code);
  if (!room) throw roomNotFound();

  const players = await participants.listHumanPlayers(client, room.id, sessionId);
  const me = players.find((player) => player.is_me);
  if (!me && !joining) throw new ApiError(403, 'NOT_MEMBER', 'Join this room first.');

  const canStart =
    room.status === 'lobby' &&
    me?.id === room.host_id &&
    players.length >= 3 &&
    players.length <= maxHumans &&
    players.every((player) => player.connected);
  return { room, players, me, canStart };
}

async function getRoomView(client, sessionId, code) {
  const state = await loadRoom(client, sessionId, code);
  return roomView(state);
}

export async function getRoom(pool, token, code) {
  return transaction(pool, async (client) => {
    const sessionId = await requireSession(client, token, { renew: false });
    return getRoomView(client, sessionId, code);
  });
}

export async function createRoom(pool, token, { displayName, rounds }) {
  return transaction(pool, async (client) => {
    const sessionId = await requireSession(client, token, { renew: true });
    const existing = await rooms.findCurrentRoom(client, sessionId);
    if (existing) {
      if (!existing.is_host) throw alreadySeated();
      return { created: false, room: await getRoomView(client, sessionId, existing.code) };
    }

    for (let attempt = 0; attempt < 5; attempt++) {
      const code = generateInviteCode();
      const roomId = await rooms.insertRoom(client, code, rounds);
      if (!roomId) continue;

      const hostId = await addHuman(client, roomId, sessionId, displayName);
      await rooms.updateHost(client, roomId, hostId);
      return { created: true, room: await getRoomView(client, sessionId, code) };
    }
    throw new ApiError(503, 'CODE_UNAVAILABLE', 'Could not assign a room code. Try again.');
  });
}

export async function joinRoom(pool, token, code, displayName) {
  return transaction(pool, async (client) => {
    const sessionId = await requireSession(client, token, { renew: true });
    const existing = await rooms.findCurrentRoom(client, sessionId);
    if (existing && existing.code !== code) throw alreadySeated();

    const state = await loadRoom(client, sessionId, code, { joining: true });
    const { room, players, me } = state;
    if (me && ['lobby', 'running'].includes(room.status)) {
      if (me.connected) return roomView(state);
      await participants.reconnectPlayer(client, me.id);
    } else {
      requireLobby(room);
      if (players.length >= maxHumans) {
        throw new ApiError(409, 'ROOM_FULL', 'This room already has eight players.');
      }
      await addHuman(client, room.id, sessionId, displayName);
    }

    if (room.status === 'lobby') await rooms.incrementPublicSeq(client, room.id);
    return getRoomView(client, sessionId, code);
  });
}

export async function changeRounds(pool, token, code, rounds) {
  return transaction(pool, async (client) => {
    const sessionId = await requireSession(client, token, { renew: true });
    const state = await loadRoom(client, sessionId, code);
    requireHost(state);
    requireLobby(state.room);
    if (state.room.round_count === rounds) return roomView(state);

    await rooms.updateRounds(client, state.room.id, rounds);
    return getRoomView(client, sessionId, code);
  });
}

export async function startRoom(pool, token, code) {
  return transaction(pool, async (client) => {
    const sessionId = await requireSession(client, token, { renew: true });
    const state = await loadRoom(client, sessionId, code);
    requireHost(state);
    if (state.room.status === 'running') return roomView(state);
    requireLobby(state.room);
    if (!state.canStart) {
      throw new ApiError(409, 'ROOM_NOT_READY', 'Start with 3 to 8 players, all connected.');
    }

    await participants.insertAI(client, state.room.id);
    const started = await rooms.markRoomRunning(client, state.room.id);
    if (!started) throw roomNotFound();
    return getRoomView(client, sessionId, code);
  });
}

export async function leaveRoom(pool, token, code) {
  return transaction(pool, async (client) => {
    const sessionId = await requireSession(client, token, { renew: true });
    const { room, players, me } = await loadRoom(client, sessionId, code);
    if (room.status === 'running') {
      // Keep the seat for reconnection without publishing a presence event.
      await participants.disconnectPlayer(client, me.id);
      return;
    }

    requireLobby(room);
    const others = players.filter((player) => !player.is_me);
    if (!others.length) {
      await rooms.deleteRoom(client, room.id);
      return;
    }

    const nextHost = others.find((player) => player.connected) ?? others[0];
    const hostId = me.id === room.host_id ? nextHost.id : room.host_id;
    await rooms.updateHost(client, room.id, hostId);
    await participants.deleteParticipant(client, me.id);
  });
}
