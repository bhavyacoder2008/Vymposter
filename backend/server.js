import { createServer } from 'node:http';
import { createApp } from './src/app.js';
import { loadConfig } from './src/config/index.js';
import { createPool } from './src/db/pool.js';
import { attachRealtime } from './src/realtime/rooms.js';
import { resetPresence } from './src/repositories/participant.repository.js';
import { startCleanup } from './src/runtime/cleanup.js';

const { PORT, DATABASE_URL } = loadConfig();
const pool = createPool(DATABASE_URL);
const app = createApp(pool);
const server = createServer(app);
let realtime;
let retry;
let cleanup;

async function initializeRooms() {
  try {
    await resetPresence(pool);
    if (!server.listening) return;
    realtime = attachRealtime(server, app);
    app.locals.initializing = false;
    cleanup = startCleanup(pool);
    console.log('Connected to PostgreSQL');
  } catch (error) {
    console.error('Room initialization failed', error.code ?? error.name);
    if (server.listening) retry = setTimeout(initializeRooms, 3000);
  }
}

app.locals.initializing = true;
server.once('error', async (error) => {
  console.error('Server failed to start', error.code);
  process.exitCode = 1;
  await pool.end();
});
server.listen(PORT, () => {
  console.log(`Vymposter API listening on port ${PORT}`);
  initializeRooms();
});

function shutdown() {
  if (!server.listening) return;
  clearInterval(cleanup);
  clearTimeout(retry);
  const drained = realtime?.close();
  console.log('Closing HTTP server and PostgreSQL connections');
  server.close(async () => {
    await drained;
    await pool.end();
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
