import * as roomService from '../services/room.service.js';
import { setGuestCookie } from '../utils/guestCookie.js';

export async function createRoom(req, res) {
  const result = await roomService.createRoom(req.app.locals.pool, req.guestToken, req.body);
  req.app.locals.realtime?.publish(result.room.code);
  setGuestCookie(res, req.guestToken);
  res.status(result.created ? 201 : 200).json(result.room);
}

export async function getRoom(req, res) {
  const room = await roomService.getRoom(req.app.locals.pool, req.guestToken, req.params.code);
  res.json(room);
}

export async function joinRoom(req, res) {
  const room = await roomService.joinRoom(
    req.app.locals.pool,
    req.guestToken,
    req.params.code,
    req.body.displayName,
  );
  req.app.locals.realtime?.publish(room.code);
  setGuestCookie(res, req.guestToken);
  res.json(room);
}

export async function changeRounds(req, res) {
  const room = await roomService.changeRounds(
    req.app.locals.pool,
    req.guestToken,
    req.params.code,
    req.body.rounds,
  );
  req.app.locals.realtime?.publish(room.code);
  setGuestCookie(res, req.guestToken);
  res.json(room);
}

export async function startRoom(req, res) {
  const { pool, realtime } = req.app.locals;
  const room = await roomService.startRoom(pool, req.guestToken, req.params.code, realtime?.isOnline);
  req.app.locals.realtime?.publish(room.code);
  setGuestCookie(res, req.guestToken);
  res.json(room);
}

export async function leaveRoom(req, res) {
  const playerId = await roomService.leaveRoom(req.app.locals.pool, req.guestToken, req.params.code);
  req.app.locals.realtime?.remove(req.params.code, playerId);
  setGuestCookie(res, req.guestToken);
  res.status(204).end();
}
