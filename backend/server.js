import { createApp } from './src/app.js';
import { loadConfig } from './src/config/index.js';
import { checkDatabase, createPool } from './src/db/pool.js';
import { startCleanup } from './src/runtime/cleanup.js';

const { PORT, DATABASE_URL } = loadConfig();
const pool = createPool(DATABASE_URL);
const app = createApp(pool);
let cleanup;

const server = app.listen(PORT, async (error) => {
  if (error) {
    console.error('Server failed to start', error.code);
    process.exitCode = 1;
    await pool.end();
    return;
  }

  console.log(`Vymposter API listening on port ${PORT}`);
  cleanup = startCleanup(pool);
  try {
    await checkDatabase(pool);
    console.log('Connected to PostgreSQL');
  } catch (error) {
    console.error('PostgreSQL unavailable. Check DATABASE_URL and /api/v1/ready.', error.code ?? error.name);
  }
});

function shutdown() {
  if (!server.listening) return;
  clearInterval(cleanup);
  console.log('Closing HTTP server and PostgreSQL connections');
  server.close(async () => {
    await pool.end();
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
