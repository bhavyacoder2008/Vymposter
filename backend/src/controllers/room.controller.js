import * as roomService from '../services/room.service.js';
import { setGuestCookie } from '../utils/guestCookie.js';

export async function createRoom(req, res) {
  const result = await roomService.createRoom(req.app.locals.pool, req.guestToken, req.body);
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
  setGuestCookie(res, req.guestToken);
  res.json(room);
}

export async function startRoom(req, res) {
  const room = await roomService.startRoom(req.app.locals.pool, req.guestToken, req.params.code);
  setGuestCookie(res, req.guestToken);
  res.json(room);
}

export async function leaveRoom(req, res) {
  await roomService.leaveRoom(req.app.locals.pool, req.guestToken, req.params.code);
  setGuestCookie(res, req.guestToken);
  res.status(204).end();
}
