import { parse } from 'cookie';
import { sessionLifetimeMs } from '../config/index.js';

const cookieName = 'vymposter_session';

export function getGuestToken(req) {
  return parse(req.headers.cookie ?? '')[cookieName];
}

export function setGuestCookie(res, token) {
  res.cookie(cookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: sessionLifetimeMs,
    path: '/',
  });
}
