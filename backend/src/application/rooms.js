import { randomInt } from 'node:crypto'
import { ApiError } from '../middleware/errors.js'
import { currentRoom } from './sessions.js'

const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
const maxHumans = 8

function inviteCode() {
  return Array.from({ length: 6 }, () => alphabet[randomInt(alphabet.length)]).join('')
}

function alreadySeated() {
  return new ApiError(409, 'ALREADY_IN_ROOM', 'Leave your current room before joining another.')
}

async function addHuman(db, roomId, sessionId, name) {
  const { rows } = await db.query(
    `INSERT INTO participants (room_id, session_id, kind, display_name, joined_at)
     VALUES ($1, $2, 'human', $3, clock_timestamp())
     ON CONFLICT (room_id, lower(display_name)) WHERE kind = 'human' DO NOTHING
     RETURNING id`,
    [roomId, sessionId, name],
  )
  if (!rows.length) throw new ApiError(409, 'NAME_TAKEN', 'That name is already in use in this room.')
  return rows[0].id
}

// Lock the room before reading its roster so joins, starts and leaves see
// the previous transaction's committed roster, even for the last free seat.
async function loadRoom(db, code, sessionId, joining = false) {
  const { rows: [room] } = await db.query(
    `SELECT id, code, status, phase, round_count, host_id, public_seq
     FROM rooms WHERE code = $1 AND expires_at > clock_timestamp() FOR UPDATE`,
    [code],
  )
  if (!room) throw new ApiError(404, 'ROOM_NOT_FOUND', 'Room not found or expired.')

  const { rows: players } = await db.query(
    `SELECT id, display_name, session_id = $2 AS is_me, disconnected_at IS NULL AS connected
     FROM participants WHERE room_id = $1 AND kind = 'human' ORDER BY joined_at, id`,
    [room.id, sessionId],
  )
  const me = players.find(player => player.is_me)
  if (!me && !joining) throw new ApiError(403, 'NOT_MEMBER', 'Join this room first.')
  return { room, players, me }
}

function ready(players) {
  return players.length >= 3 && players.length <= maxHumans && players.every(p => p.connected)
}

function snapshot({ room, players, me }) {
  const state = {
    code: room.code,
    status: room.status,
    phase: room.phase,
    rounds: room.round_count,
    publicSeq: Number(room.public_seq),
  }
  // No lobby roster, connection state or stable identifiers during play.
  if (room.status !== 'lobby') return state

  return {
    ...state,
    canStart: me.id === room.host_id && ready(players),
    players: players.map(player => ({
      displayName: player.display_name,
      isHost: player.id === room.host_id,
      isMe: player.is_me,
      connected: player.connected,
    })),
  }
}

export async function getRoom(db, sessionId, code) {
  return snapshot(await loadRoom(db, code, sessionId))
}

export async function createRoom(db, sessionId, { displayName, rounds }) {
  const existing = await currentRoom(db, sessionId)
  if (existing) {
    if (!existing.is_host) throw alreadySeated()
    return { created: false, room: await getRoom(db, sessionId, existing.code) }
  }

  for (let attempt = 0; attempt < 5; attempt++) {
    const code = inviteCode()
    const { rows } = await db.query(
      `INSERT INTO rooms (code, round_count, expires_at)
       VALUES ($1, $2, now() + interval '2 hours')
       ON CONFLICT (code) DO NOTHING RETURNING id`,
      [code, rounds],
    )
    if (!rows.length) continue
    const roomId = rows[0].id
    const hostId = await addHuman(db, roomId, sessionId, displayName)
    await db.query('UPDATE rooms SET host_id = $2, public_seq = 1 WHERE id = $1', [roomId, hostId])
    return { created: true, room: await getRoom(db, sessionId, code) }
  }
  throw new ApiError(503, 'CODE_UNAVAILABLE', 'Could not assign a room code. Try again.')
}

export async function joinRoom(db, sessionId, code, displayName) {
  const existing = await currentRoom(db, sessionId)
  if (existing && existing.code !== code) throw alreadySeated()
  const state = await loadRoom(db, code, sessionId, true)
  const { room, players, me } = state
  if (me && ['lobby', 'running'].includes(room.status)) {
    if (me.connected) return snapshot(state)
    await db.query('UPDATE participants SET disconnected_at = NULL WHERE id = $1', [me.id])
  } else {
    requireLobby(room)
    if (players.length >= maxHumans) throw new ApiError(409, 'ROOM_FULL', 'This room already has eight players.')
    await addHuman(db, room.id, sessionId, displayName)
  }
  if (room.status === 'lobby') {
    await db.query('UPDATE rooms SET public_seq = public_seq + 1 WHERE id = $1', [room.id])
  }
  return getRoom(db, sessionId, code)
}

function requireLobby(room) {
  if (room.status !== 'lobby') throw new ApiError(409, 'ROOM_CLOSED', 'The lobby is closed.')
}

function requireHost({ room, me }) {
  if (room.host_id !== me.id) throw new ApiError(403, 'HOST_ONLY', 'Only the host can do that.')
}

export async function changeRounds(db, sessionId, code, rounds) {
  const state = await loadRoom(db, code, sessionId)
  requireHost(state)
  requireLobby(state.room)
  if (state.room.round_count === rounds) return snapshot(state)
  await db.query('UPDATE rooms SET round_count = $2, public_seq = public_seq + 1 WHERE id = $1',
    [state.room.id, rounds])
  return getRoom(db, sessionId, code)
}

export async function startRoom(db, sessionId, code) {
  const state = await loadRoom(db, code, sessionId)
  requireHost(state)
  const { room, players } = state
  if (room.status === 'running') return snapshot(state)
  requireLobby(room)
  if (!ready(players)) {
    throw new ApiError(409, 'ROOM_NOT_READY', 'Start with 3 to 8 players, all connected.')
  }
  await db.query("INSERT INTO participants (room_id, kind) VALUES ($1, 'ai')", [room.id])
  await db.query(
    `UPDATE rooms SET status = 'running', phase = 'prepare', public_seq = public_seq + 1,
       expires_at = now() + interval '2 hours' WHERE id = $1`,
    [room.id],
  )
  return getRoom(db, sessionId, code)
}

export async function leaveRoom(db, sessionId, code) {
  const { room, players, me } = await loadRoom(db, code, sessionId)
  if (room.status === 'running') {
    // Keep the seat and score for reconnection, without a public presence event.
    await db.query('UPDATE participants SET disconnected_at = COALESCE(disconnected_at, now()) WHERE id = $1', [me.id])
    return
  }
  requireLobby(room)
  const others = players.filter(player => !player.is_me)
  if (!others.length) {
    await db.query('DELETE FROM rooms WHERE id = $1', [room.id])
    return
  }
  const nextHost = others.find(player => player.connected) ?? others[0]
  const hostId = me.id === room.host_id ? nextHost.id : room.host_id
  await db.query('UPDATE rooms SET host_id = $2, public_seq = public_seq + 1 WHERE id = $1', [room.id, hostId])
  await db.query('DELETE FROM participants WHERE id = $1', [me.id])
}
