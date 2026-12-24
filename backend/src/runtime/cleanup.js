import { deleteExpiredRooms } from '../repositories/room.repository.js';
import { deleteExpiredSessions } from '../repositories/session.repository.js';

export async function removeExpired(pool) {
  // Delete rooms first so their participants release references to expired sessions.
  await deleteExpiredRooms(pool);
  await deleteExpiredSessions(pool);
}

export function startCleanup(pool) {
  const timer = setInterval(async () => {
    try {
      await removeExpired(pool);
    } catch (error) {
      console.error('Expiry cleanup failed', error.code ?? error.name);
    }
  }, 60_000);
  return timer.unref();
}
