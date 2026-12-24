export async function removeExpired(pool) {
  // The schema cascades room deletion to its participants and round data.
  await pool.query('DELETE FROM rooms WHERE expires_at <= now()')
  await pool.query(`
    DELETE FROM sessions s WHERE expires_at <= now()
    AND NOT EXISTS (SELECT 1 FROM participants WHERE session_id = s.id)
  `)
}

export function startCleanup(pool) {
  const timer = setInterval(async () => {
    try {
      await removeExpired(pool)
    } catch (error) {
      console.error('Expiry cleanup failed', error.code ?? error.name)
    }
  }, 60_000)
  return timer.unref()
}
