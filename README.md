# Vymposter

Vymposter is a social deduction game where 3–8 friends answer the same prompt, question each other, and vote to uncover the AI posing as one of them.

**Currently in development.**

## Backend setup

Use Node.js 22.9 or newer and PostgreSQL 13 or newer. If PowerShell cannot find `psql`, add the PostgreSQL tools for this terminal session. Adjust the version number for your installation.

```powershell
$env:Path += ";C:\Program Files\PostgreSQL\18\bin"
```

```powershell
Set-Location backend
npm ci
if (!(Test-Path .env)) { Copy-Item .env.example .env }
```

Set `DATABASE_URL` in `backend/.env` to your PostgreSQL connection URL. The example uses the local `postgres` role and a database named `vymposter`. URL-encode special characters in the password. Keep credentials out of Git.

For a fresh local database, run the following once, adjusting the role and database name to match your URL. Skip `createdb` if the empty database already exists.

```powershell
createdb -h 127.0.0.1 -U postgres vymposter
psql -h 127.0.0.1 -U postgres -d vymposter -v ON_ERROR_STOP=1 -f db/schema.sql -f db/seed.sql
```

The 12-table schema covers the lobby, gameplay, AI and playtest metrics. Apply schema changes to existing databases manually. You can rerun `seed.sql` without duplicating prompts.

Run `npm run dev` for automatic restarts or `npm start` for a normal start. The default port is 3000.

- [Health](http://localhost:3000/api/v1/health) checks whether Express is responding.
- [Readiness](http://localhost:3000/api/v1/ready) checks the PostgreSQL connection with `SELECT 1`. It returns HTTP 503 while the database is unavailable.

## Run the live lobby

Keep the backend running. From the repository root in a second terminal, run the frontend.

```powershell
Set-Location frontend
npm ci
npm run dev
```

Open the URL printed by Vite. Create a room, enter a display name and share the six-character code. Use separate browser profiles or devices to test different players. Tabs in the same profile share a seat. The host can change the round count and start when 3–8 players are connected. Starting locks the roster and shows the match preparation screen. The timed round engine is still in development.

Vite proxies `/api` and `/ws` to `http://127.0.0.1:3000`. If your backend runs elsewhere, set `VYMPOSTER_API` in the frontend terminal before running Vite. In production, forward both paths to the same Node process, allow WebSocket upgrades, and serve the React entry point for `/room/:code` on reload.

## Backend structure

[`server.js`](backend/server.js) loads configuration, creates the PostgreSQL pool, and starts the API and expiry timer. [`createApp(pool)`](backend/src/app.js) wires up Express so tests can supply an isolated database or a test double.

To follow a join request through `backend/src/`, start with `POST /api/v1/rooms/:code/join`.

1. [Room routes](backend/src/routes/room.routes.js) select the handler. [Middleware](backend/src/middlewares/) checks the origin, reads the guest cookie, and limits admission attempts. [Room validators](backend/src/validators/room.validator.js) normalize the code and validate the body with Zod.
2. The [room controller](backend/src/controllers/room.controller.js) passes the token, room code, and display name to the [room service](backend/src/services/room.service.js).
3. The service opens a [transaction](backend/src/db/transaction.js), renews and locks the guest session, then locks the room before checking the roster. [Repositories](backend/src/repositories/) run the SQL on the same database connection.
4. The [room view](backend/src/views/room.view.js) selects the fields the guest can see. The controller sends the cookie and response after commit. If an operation fails, the transaction rolls back and [error middleware](backend/src/middlewares/errors.js) formats the response.

## Guest sessions and rooms

Call `POST /api/v1/sessions` first. Keep the returned HTTP-only cookie for subsequent requests. Separate browsers or separate cookie jars represent different guests. Send JSON bodies with `Content-Type: application/json`.

| Method and path under `/api/v1` | Body | Result |
| --- | --- | --- |
| `POST /sessions` | None | Creates or renews a guest session and returns `roomCode` or `null`. |
| `POST /rooms` | `{"displayName":"Fox","rounds":5}` | Creates a lobby and returns its six-character code and roster. Rounds default to 5. Repeating the request as host returns the same room. |
| `POST /rooms/:code/join` | `{"displayName":"Owl"}` | Joins an open lobby or restores the same seat and name. |
| `GET /rooms/:code` | None | Returns the member's room view. Lobby entries include `isMe`, `isHost` and `connected`. |
| `PATCH /rooms/:code` | `{"rounds":7}` | Lets the host choose 3, 5 or 7 rounds in the lobby. |
| `POST /rooms/:code/start` | None | With 3–8 connected humans, the host locks the roster and adds one AI. |
| `POST /rooms/:code/leave` | None | Returns 204. Frees a lobby seat or reserves a running seat for reconnection. |

Each guest can occupy one active room. Lobby names must be unique ignoring case and contain 1–24 characters after trimming. The earliest connected guest takes over when the host leaves the lobby. The last departure closes it.

### Live connections

After creating or joining a room, open `/ws?room=ABC123` on the same origin with the guest cookie. The server verifies the origin, session and membership before accepting the connection. HTTP requests still handle all room changes. After each commit, the server sends each connected member their own complete `room.snapshot` containing `room` and `serverNow` in milliseconds. The room has a `publicSeq` counter. Discard older snapshots. Send `{"type":"room.sync"}` to refresh the current view. The server accepts one sync per second and limits each message to 1 KiB.

A lobby seat starts offline until its first socket connects. The server pings every 15 seconds and drops sockets that miss the next heartbeat. When the last tab disconnects, the lobby holds the seat for 30 seconds. Start stays disabled while a seat is offline. Refreshing or reconnecting within that window restores the same seat. After the grace period the server releases the seat and transfers host duties if needed. Explicitly leaving a lobby releases the seat immediately.

Running matches keep disconnected seats until the match ends or expires. During `prepare`, snapshots omit lobby identities and connection changes. A socket closed with code `4001` no longer has a seat on that connection. Other disconnects trigger automatic retries with backoff. Run one backend instance per database. On restart, it marks previously online guests offline so they can reconnect.

Guest sessions last 24 hours from creation or the last successful write. Rooms expire two hours after creation. A successful start gives the room another two hours. If the lobby expires while the start request waits for a database lock, the server returns HTTP 404 (`ROOM_NOT_FOUND`) and rolls back the start.

The server removes expired rooms and unreferenced expired sessions every minute. Session, room creation and join attempts share a limit of 60 per IP per minute.

Browser writes must come from the same origin. Set `APP_ORIGIN` to the exact public origin (for example, `https://game.example.com`) if a reverse proxy changes the host or protocol. Set `NODE_ENV=production` when serving over HTTPS to enable secure cookies.

## Tests

Run `npm test` from `backend/`. To include the PostgreSQL room tests, point `TEST_DATABASE_URL` at a separate test database before running the command. The tests create a randomly named schema from `db/schema.sql` and drop it afterward. Without that variable, the database suite is skipped.

Run `npm test` from `frontend/` for Playwright checks. To include the three-browser lobby test, start the backend against a separate test database with the schema installed, then set `$env:VYMPOSTER_API = 'http://127.0.0.1:3000'` in the frontend terminal. The browser test creates a real room and starts a match.
