import { checkDatabase } from '../db/pool.js';
import { ApiError } from '../utils/ApiError.js';

export function health(req, res) {
  res.json({ status: 'ok' });
}

export async function ready(req, res) {
  res.set('Cache-Control', 'no-store');
  try {
    await checkDatabase(req.app.locals.pool);
  } catch (error) {
    console.error('PostgreSQL readiness check failed', error.code ?? error.name);
    throw new ApiError(503, 'DB_UNAVAILABLE', 'Database unavailable.');
  }
  res.json({ status: 'ready' });
}
