import { Pool } from 'pg';

export async function checkDatabase(pool) {
  await pool.query('SELECT 1');
}

export function createPool(connectionString) {
  const pool = new Pool({
    connectionString,
    connectionTimeoutMillis: 3000,
    idleTimeoutMillis: 10000,
    query_timeout: 5000,
  });

  pool.on('error', (error) => {
    console.error('Idle PostgreSQL connection failed', error.code ?? error.name);
  });

  return pool;
}
