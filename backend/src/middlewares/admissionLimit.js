import { rateLimit } from 'express-rate-limit';

export function createAdmissionLimit() {
  return rateLimit({
    windowMs: 60_000,
    limit: 60,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { code: 'TOO_MANY_REQUESTS', message: 'Too many attempts. Try again in a minute.' },
  });
}
