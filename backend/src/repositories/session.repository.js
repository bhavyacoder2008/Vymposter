export async function findSessionId(client, tokenHash) {
  const { rows } = await client.query(
    'SELECT id FROM sessions WHERE token_hash = $1 AND expires_at > clock_timestamp()',
    [tokenHash],
  );
  return rows[0]?.id;
}

export async function renewSession(client, tokenHash, lifetimeMs) {
  const { rows } = await client.query(
    `UPDATE sessions SET expires_at = clock_timestamp() + $2 * interval '1 millisecond'
     WHERE token_hash = $1 AND expires_at > clock_timestamp() RETURNING id`,
    [tokenHash, lifetimeMs],
  );
  return rows[0]?.id;
}

export async function insertSession(client, tokenHash, lifetimeMs) {
  await client.query(
    `INSERT INTO sessions (token_hash, expires_at)
     VALUES ($1, clock_timestamp() + $2 * interval '1 millisecond')`,
    [tokenHash, lifetimeMs],
  );
}

export async function deleteExpiredSessions(pool) {
  await pool.query(`
    DELETE FROM sessions s WHERE expires_at <= now()
    AND NOT EXISTS (SELECT 1 FROM participants WHERE session_id = s.id)
  `);
}
