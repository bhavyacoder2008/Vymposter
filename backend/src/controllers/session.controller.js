import * as sessionService from '../services/session.service.js';
import { setGuestCookie } from '../utils/guestCookie.js';

export async function openSession(req, res) {
  const guest = await sessionService.openSession(req.app.locals.pool, req.guestToken);
  setGuestCookie(res, guest.token);
  res.status(guest.created ? 201 : 200).json({ roomCode: guest.roomCode });
}
