import { z } from 'zod';
import { validateBody } from '../middlewares/validateBody.js';
import { ApiError } from '../utils/ApiError.js';

const displayName = z
  .string()
  .trim()
  .normalize()
  .min(1)
  .refine((name) => name.isWellFormed() && !/\p{Cc}/u.test(name))
  .refine((name) => Array.from(name).length <= 24);
const rounds = z.union([z.literal(3), z.literal(5), z.literal(7)]);

export const validateCreateRoom = validateBody(z.strictObject({ displayName, rounds: rounds.default(5) }));
export const validateJoinRoom = validateBody(z.strictObject({ displayName }));
export const validateRoomSettings = validateBody(z.strictObject({ rounds }));

export function parseRoomCode(code) {
  if (typeof code !== 'string' || !/^[a-zA-Z0-9]{6}$/.test(code)) {
    throw new ApiError(400, 'INVALID_CODE', 'Enter a six-character room code.');
  }
  return code.toUpperCase();
}

export function validateRoomCode(req, res, next, code) {
  req.params.code = parseRoomCode(code);
  next();
}
