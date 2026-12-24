import { createHash, randomBytes } from 'node:crypto'
import { ApiError } from '../middleware/errors.js'

export const sessionLifetime = 24 * 60 * 60 * 1000

function tokenHash(token) {
  return createHash('sha256').update(token).digest()
}

async function findSession(db, token, renew) {
  if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token)) return null

  // Every mutation locks the session before locking a room. Two parallel
  // requests from one guest therefore cannot claim seats in different rooms.
  const result = renew
    ? await db.query(
        `UPDATE sessions SET expires_at = clock_timestamp() + $2 * interval '1 millisecond'
         WHERE token_hash = $1 AND expires_at > clock_timestamp() RETURNING id`,
        [tokenHash(token), sessionLifetime],
      )
    : await db.query(
        'SELECT id FROM sessions WHERE token_hash = $1 AND expires_at > clock_timestamp()',
        [tokenHash(token)],
      )
  return result.rows[0]?.id
}

export async function requireSession(db, token, renew) {
  const id = await findSession(db, token, renew)
  if (!id) throw new ApiError(401, 'SESSION_REQUIRED', 'Create or resume a guest session first.')
  return id
}

export async function currentRoom(db, sessionId) {
  const { rows } = await db.query(
    `SELECT r.code, r.host_id = p.id AS is_host
     FROM participants p JOIN rooms r ON r.id = p.room_id
     WHERE p.session_id = $1 AND r.status IN ('lobby', 'running')
       AND r.expires_at > clock_timestamp()`,
    [sessionId],
  )
  return rows[0]
}

export async function openSession(db, token) {
  const id = await findSession(db, token, true)
  if (id) {
    const room = await currentRoom(db, id)
    return { token, created: false, roomCode: room?.code ?? null }
  }

  const newToken = randomBytes(32).toString('base64url')
  await db.query(
    `INSERT INTO sessions (token_hash, expires_at)
     VALUES ($1, clock_timestamp() + $2 * interval '1 millisecond')`,
    [tokenHash(newToken), sessionLifetime],
  )
  return { token: newToken, created: true, roomCode: null }
}
