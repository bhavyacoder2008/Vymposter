import { STATUS_CODES } from 'node:http';
import { WebSocket, WebSocketServer } from 'ws';
import { findStaleLobbies } from '../repositories/participant.repository.js';
import { authorizeSocket, syncRoom } from '../services/room.service.js';
import { ApiError } from '../utils/ApiError.js';
import { getGuestToken } from '../utils/guestCookie.js';
import { parseRoomCode } from '../validators/room.validator.js';

function reject(socket, status) {
  socket.end(`HTTP/1.1 ${status} ${STATUS_CODES[status]}\r\nConnection: close\r\n\r\n`);
}

function logFailure(error) {
  console.error('Room connection failed', error.code ?? error.name);
}

export function attachRealtime(server, app, { heartbeatMs = 15_000 } = {}) {
  const { pool } = app.locals;
  const wss = new WebSocketServer({ noServer: true, maxPayload: 1024, perMessageDeflate: false });
  const rooms = new Map();
  const pending = new Map();
  const retry = new Set();
  let closed = false;

  function isOnline(code, playerId) {
    for (const ws of rooms.get(code) ?? []) {
      if (ws.playerId === playerId && ws.readyState === WebSocket.OPEN) return true;
    }
    return false;
  }

  async function refresh(code) {
    if (closed) return;
    const sockets = [...(rooms.get(code) ?? [])].filter((ws) => ws.readyState === WebSocket.OPEN);
    const onlineIds = [...new Set(sockets.map((ws) => ws.playerId))];
    const views = await syncRoom(pool, code, onlineIds);
    for (const ws of sockets) {
      if (ws.readyState !== WebSocket.OPEN) continue;
      const room = views.get(ws.playerId);
      if (!room) {
        ws.close(4001, 'Seat unavailable');
      } else if (ws.lastSeq !== room.publicSeq) {
        ws.lastSeq = room.publicSeq;
        ws.send(JSON.stringify({ type: 'room.snapshot', room, serverNow: Date.now() }));
      }
    }
  }

  // A slow commit must never publish an old roster after a newer one.
  function publish(code) {
    if (closed) return;
    const previous = pending.get(code) ?? Promise.resolve();
    const job = previous.then(() => refresh(code)).then(
      () => retry.delete(code),
      (error) => {
        // If the last tab closes during a database outage there is no socket left to trigger a retry.
        retry.add(code);
        logFailure(error);
      },
    );
    pending.set(code, job);
    job.then(() => {
      if (pending.get(code) === job) pending.delete(code);
    });
    return job;
  }

  function remove(code, playerId) {
    for (const ws of rooms.get(code) ?? []) {
      if (ws.playerId === playerId) ws.close(4001, 'Left room');
    }
    publish(code);
  }

  function subscribe(ws, code, playerId) {
    const sockets = rooms.get(code) ?? new Set();
    rooms.set(code, sockets);
    sockets.add(ws);
    ws.playerId = playerId;
    ws.alive = true;
    ws.on('error', logFailure);
    ws.on('pong', () => { ws.alive = true; });
    ws.on('close', () => {
      sockets.delete(ws);
      if (!sockets.size) rooms.delete(code);
      publish(code);
    });
    let lastSync = 0;
    ws.on('message', (data, binary) => {
      let command;
      try {
        if (!binary) command = JSON.parse(data.toString());
      } catch {
        return ws.close(1007, 'Invalid JSON');
      }
      if (command?.type !== 'room.sync') return ws.close(1008, 'Unknown command');
      if (Date.now() - lastSync < 1000) return;
      lastSync = Date.now();
      ws.lastSeq = undefined;
      publish(code);
    });
    publish(code);
  }

  async function upgrade(req, socket, head) {
    socket.on('error', logFailure);
    try {
      const url = new URL(req.url, 'http://localhost');
      if (url.pathname !== '/ws') return reject(socket, 404);
      const protocol = req.socket.encrypted ? 'https' : 'http';
      const expected = process.env.APP_ORIGIN || protocol + '://' + req.headers.host;
      if (req.headers.origin !== expected || req.headers['sec-fetch-site'] === 'cross-site') {
        return reject(socket, 403);
      }
      const code = parseRoomCode(url.searchParams.get('room'));
      const playerId = await authorizeSocket(pool, getGuestToken(req), code);
      if (closed || socket.destroyed) return socket.destroy();
      wss.handleUpgrade(req, socket, head, (ws) => subscribe(ws, code, playerId));
    } catch (error) {
      if (!(error instanceof ApiError)) logFailure(error);
      reject(socket, error instanceof ApiError ? error.status : 503);
    }
  }

  function heartbeat() {
    for (const ws of wss.clients) {
      if (!ws.alive) {
        ws.terminate();
        continue;
      }
      ws.alive = false;
      ws.ping();
    }
    for (const code of new Set([...rooms.keys(), ...retry])) publish(code);
  }
  const heartbeatTimer = setInterval(heartbeat, heartbeatMs);

  async function releaseExpiredSeats() {
    const stale = await findStaleLobbies(pool);
    await Promise.all(stale.map(({ code }) => publish(code)));
  }
  const sweep = setInterval(() => releaseExpiredSeats().catch(logFailure), 1000);

  async function close() {
    closed = true;
    clearInterval(heartbeatTimer);
    clearInterval(sweep);
    server.off('upgrade', upgrade);
    for (const ws of wss.clients) ws.terminate();
    wss.close();
    await Promise.all(pending.values());
  }

  server.on('upgrade', upgrade);
  app.locals.realtime = { publish, remove, close, releaseExpiredSeats, isOnline };
  return app.locals.realtime;
}
