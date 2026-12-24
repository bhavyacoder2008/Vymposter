export async function listHumanPlayers(client, roomId, sessionId) {
  const { rows } = await client.query(
    `SELECT id, display_name, session_id = $2 AS is_me, disconnected_at IS NULL AS connected
     FROM participants WHERE room_id = $1 AND kind = 'human' ORDER BY joined_at, id`,
    [roomId, sessionId],
  );
  return rows;
}

export async function insertHuman(client, roomId, sessionId, displayName) {
  const { rows } = await client.query(
    `INSERT INTO participants (room_id, session_id, kind, display_name, joined_at)
     VALUES ($1, $2, 'human', $3, clock_timestamp())
     ON CONFLICT (room_id, lower(display_name)) WHERE kind = 'human' DO NOTHING
     RETURNING id`,
    [roomId, sessionId, displayName],
  );
  return rows[0]?.id;
}

export async function insertAI(client, roomId) {
  await client.query("INSERT INTO participants (room_id, kind) VALUES ($1, 'ai')", [roomId]);
}

export async function reconnectPlayer(client, playerId) {
  await client.query('UPDATE participants SET disconnected_at = NULL WHERE id = $1', [playerId]);
}

export async function disconnectPlayer(client, playerId) {
  await client.query('UPDATE participants SET disconnected_at = COALESCE(disconnected_at, now()) WHERE id = $1', [
    playerId,
  ]);
}

export async function deleteParticipant(client, playerId) {
  await client.query('DELETE FROM participants WHERE id = $1', [playerId]);
}
