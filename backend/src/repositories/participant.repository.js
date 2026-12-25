export async function listHumanPlayers(client, roomId) {
  const { rows } = await client.query(
    `SELECT id, session_id, display_name, disconnected_at IS NULL AS connected
     FROM participants WHERE room_id = $1 AND kind = 'human' ORDER BY joined_at, id`,
    [roomId],
  );
  return rows;
}

export async function insertHuman(client, roomId, sessionId, displayName) {
  const { rows } = await client.query(
    `INSERT INTO participants (room_id, session_id, kind, display_name, joined_at, disconnected_at)
     VALUES ($1, $2, 'human', $3, clock_timestamp(), clock_timestamp())
     ON CONFLICT (room_id, lower(display_name)) WHERE kind = 'human' DO NOTHING
     RETURNING id`,
    [roomId, sessionId, displayName],
  );
  return rows[0]?.id;
}

export async function insertAI(client, roomId) {
  await client.query("INSERT INTO participants (room_id, kind) VALUES ($1, 'ai')", [roomId]);
}

export async function updatePresence(client, roomId, onlineIds) {
  const { rowCount } = await client.query(
    `UPDATE participants
     SET disconnected_at = CASE WHEN id = ANY($2::uuid[]) THEN NULL ELSE clock_timestamp() END
     WHERE room_id = $1 AND kind = 'human'
       AND (disconnected_at IS NULL) <> (id = ANY($2::uuid[]))`,
    [roomId, onlineIds],
  );
  return rowCount;
}

export async function resetPresence(pool) {
  // A single server owns every socket. Give previously online guests time to reconnect on restart.
  await pool.query(`
    WITH reset AS (
      UPDATE participants SET disconnected_at = clock_timestamp()
      WHERE kind = 'human' AND disconnected_at IS NULL RETURNING room_id
    )
    UPDATE rooms SET public_seq = public_seq + 1
    WHERE status = 'lobby' AND id IN (SELECT room_id FROM reset)
  `);
}

const gracePeriod = '30 seconds';

export async function findStaleLobbies(pool) {
  const { rows } = await pool.query(
    `SELECT DISTINCT r.code FROM rooms r JOIN participants p ON r.id = p.room_id
     WHERE r.status = 'lobby' AND r.expires_at > now()
       AND p.disconnected_at <= now() - $1::interval`,
    [gracePeriod],
  );
  return rows;
}

export async function findStaleSeats(client, roomId) {
  const { rows } = await client.query(
    `SELECT id FROM participants WHERE room_id = $1
     AND disconnected_at <= clock_timestamp() - $2::interval`,
    [roomId, gracePeriod],
  );
  return new Set(rows.map((row) => row.id));
}

export async function disconnectPlayer(client, playerId) {
  await client.query('UPDATE participants SET disconnected_at = COALESCE(disconnected_at, now()) WHERE id = $1', [
    playerId,
  ]);
}

export async function deleteParticipant(client, playerId) {
  await client.query('DELETE FROM participants WHERE id = $1', [playerId]);
}
