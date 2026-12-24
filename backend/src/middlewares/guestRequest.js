import { ApiError } from '../utils/ApiError.js';
import { getGuestToken } from '../utils/guestCookie.js';

export function guestRequest(req, res, next) {
  res.set('Cache-Control', 'no-store');

  if (!['GET', 'HEAD'].includes(req.method)) {
    const origin = req.get('origin');
    const expected = process.env.APP_ORIGIN || req.protocol + '://' + req.host;
    if ((origin && origin !== expected) || req.get('sec-fetch-site') === 'cross-site') {
      throw new ApiError(403, 'INVALID_ORIGIN', 'Use the same origin as the game.');
    }
  }

  req.guestToken = getGuestToken(req);
  next();
}
