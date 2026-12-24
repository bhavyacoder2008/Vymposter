import { createHash, randomBytes } from 'node:crypto';
import { sessionLifetimeMs } from '../config/index.js';
import { transaction } from '../db/transaction.js';
import { findCurrentRoom } from '../repositories/room.repository.js';
import { findSessionId, insertSession, renewSession } from '../repositories/session.repository.js';
import { ApiError } from '../utils/ApiError.js';

function hashToken(token) {
  return createHash('sha256').update(token).digest();
}

async function findSession(client, token, renew) {
  if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token)) return null;

  const tokenHash = hashToken(token);
  if (renew) return renewSession(client, tokenHash, sessionLifetimeMs);
  return findSessionId(client, tokenHash);
}

export async function openSession(pool, token) {
  return transaction(pool, async (client) => {
    const sessionId = await findSession(client, token, true);
    if (sessionId) {
      const room = await findCurrentRoom(client, sessionId);
      return { token, created: false, roomCode: room?.code ?? null };
    }

    const newToken = randomBytes(32).toString('base64url');
    await insertSession(client, hashToken(newToken), sessionLifetimeMs);
    return { token: newToken, created: true, roomCode: null };
  });
}

export async function requireSession(client, token, { renew }) {
  // Renewing locks the session before any room. Concurrent writes by one
  // guest cannot claim seats in two different rooms.
  const sessionId = await findSession(client, token, renew);
  if (!sessionId) {
    throw new ApiError(401, 'SESSION_REQUIRED', 'Create or resume a guest session first.');
  }
  return sessionId;
}
