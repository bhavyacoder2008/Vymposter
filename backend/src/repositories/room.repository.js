export async function findCurrentRoom(client, sessionId) {
  const { rows } = await client.query(
    `SELECT r.code, r.host_id = p.id AS is_host
     FROM participants p JOIN rooms r ON r.id = p.room_id
     WHERE p.session_id = $1 AND r.status IN ('lobby', 'running')
       AND r.expires_at > clock_timestamp()`,
    [sessionId],
  );
  return rows[0];
}

export async function lockRoom(client, code) {
  // A WHERE filter on the locking SELECT can run before the wait for the row lock.
  // Check database wall time only after PostgreSQL has locked the room.
  const { rows } = await client.query(
    `WITH locked_room AS MATERIALIZED (
       SELECT id, code, status, phase, round_count, host_id, public_seq, expires_at
       FROM rooms WHERE code = $1 FOR UPDATE
     )
     SELECT id, code, status, phase, round_count, host_id, public_seq
     FROM locked_room WHERE expires_at > clock_timestamp()`,
    [code],
  );
  return rows[0];
}

export async function insertRoom(client, code, rounds) {
  const { rows } = await client.query(
    `INSERT INTO rooms (code, round_count, expires_at)
     VALUES ($1, $2, now() + interval '2 hours')
     ON CONFLICT (code) DO NOTHING RETURNING id`,
    [code, rounds],
  );
  return rows[0]?.id;
}

export async function updateHost(client, roomId, hostId) {
  await client.query('UPDATE rooms SET host_id = $2, public_seq = public_seq + 1 WHERE id = $1', [roomId, hostId]);
}

export async function incrementPublicSeq(client, roomId) {
  await client.query('UPDATE rooms SET public_seq = public_seq + 1 WHERE id = $1', [roomId]);
}

export async function updateRounds(client, roomId, rounds) {
  await client.query('UPDATE rooms SET round_count = $2, public_seq = public_seq + 1 WHERE id = $1', [
    roomId,
    rounds,
  ]);
}

export async function markRoomRunning(client, roomId) {
  const { rowCount } = await client.query(
    `UPDATE rooms SET status = 'running', phase = 'prepare', public_seq = public_seq + 1,
       expires_at = clock_timestamp() + interval '2 hours'
     WHERE id = $1 AND expires_at > clock_timestamp()`,
    [roomId],
  );
  return rowCount === 1;
}

export async function deleteRoom(client, roomId) {
  await client.query('DELETE FROM rooms WHERE id = $1', [roomId]);
}

export async function deleteExpiredRooms(pool) {
  await pool.query('DELETE FROM rooms WHERE expires_at <= now()');
}
