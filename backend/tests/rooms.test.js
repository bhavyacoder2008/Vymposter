import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { after, afterEach, before, beforeEach, describe, it } from 'node:test';
import { Pool } from 'pg';
import { createApp } from '../src/app.js';
import { removeExpired } from '../src/runtime/cleanup.js';

const connectionString = process.env.TEST_DATABASE_URL;

describe('room API with PostgreSQL', { skip: !connectionString && 'Set TEST_DATABASE_URL to run' }, () => {
  const schema = 'test_' + randomUUID().replaceAll('-', '');
  let db, server, base;

  before(async () => {
    db = new Pool({ connectionString, options: '-c search_path=' + schema });
    await db.query('CREATE SCHEMA ' + schema);
    assert.equal((await db.query('SELECT current_schema() AS name')).rows[0].name, schema);
    await db.query(await readFile(new URL('../db/schema.sql', import.meta.url), 'utf8'));
  });

  // Each test gets a fresh admission limit, regardless of how many guests earlier tests created.
  beforeEach(async () => {
    server = createApp(db).listen(0, '127.0.0.1');
    await once(server, 'listening');
    base = 'http://127.0.0.1:' + server.address().port + '/api/v1';
  });

  afterEach(async () => {
    if (server) await new Promise((resolve) => server.close(resolve));
  });

  after(async () => {
    try {
      await db.query('DROP SCHEMA ' + schema + ' CASCADE');
    } finally {
      await db.end();
    }
  });

  async function request(cookie, method, path, body, expected) {
    const res = await fetch(base + path, {
      method,
      headers: { cookie, 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = res.status === 204 ? null : await res.json();
    if (expected) assert.equal(res.status, expected, method + ' ' + path + ' ' + JSON.stringify(data));
    return { status: res.status, data, cookie: res.headers.get('set-cookie') };
  }

  async function guest() {
    const { cookie, data } = await request('', 'POST', '/sessions', undefined, 201);
    assert.deepEqual(data, { roomCode: null });
    assert.match(cookie, /HttpOnly/);
    assert.match(cookie, /SameSite=Lax/);
    return cookie.split(';')[0];
  }

  async function lobby() {
    const host = await guest();
    const { data } = await request(host, 'POST', '/rooms', { displayName: '  Fox  ' }, 201);
    return { host, code: data.code, path: '/rooms/' + data.code };
  }

  it('restores a guest and serializes repeated create requests', async () => {
    const host = await guest();
    const create = () => request(host, 'POST', '/rooms', { displayName: '  Fox ' });
    const results = await Promise.all([create(), create()]);
    assert.deepEqual(results.map((r) => r.status).sort(), [200, 201]);
    assert.deepEqual(results[0].data, results[1].data);
    const { code, rounds, players, canStart } = results[0].data;
    assert.match(code, /^[A-Z0-9]{6}$/);
    assert.equal(rounds, 5);
    assert.equal(canStart, false);
    assert.deepEqual(players, [{ displayName: 'Fox', isHost: true, isMe: true, connected: true }]);
    const resumed = await request(host, 'POST', '/sessions', undefined, 200);
    assert.equal(resumed.cookie.split(';')[0], host);
    assert.deepEqual(resumed.data, { roomCode: code });
    const stranger = await guest();
    await request(stranger, 'GET', '/rooms/' + code, undefined, 403);
    await request('', 'GET', '/rooms/' + code, undefined, 401);
    await request(host + 'x', 'GET', '/rooms/' + code, undefined, 401);
    await request(stranger, 'POST', '/rooms/' + code + '/join', { displayName: 'fOX' }, 409);
    await request(stranger, 'POST', '/rooms/' + code.toLowerCase() + '/join', { displayName: 'Owl' }, 200);
    const retry = await request(stranger, 'POST', '/rooms/' + code + '/join', { displayName: 'New' }, 200);
    assert.equal(retry.data.players.length, 2);
    assert.equal(retry.data.players[1].displayName, 'Owl');
    assert.equal(retry.data.players[1].isMe, true);
    await request(stranger, 'POST', '/rooms', { displayName: 'Owl' }, 409);
  });

  it('renews the session and cookie only on successful writes', async () => {
    const { host, path, code } = await lobby();
    const {
      rows: [session],
    } = await db.query(
      `UPDATE sessions SET expires_at = now() + interval '1 hour'
       WHERE id = (SELECT session_id FROM participants JOIN rooms ON rooms.id = room_id
                   WHERE rooms.code = $1 AND participants.id = rooms.host_id)
       RETURNING id, expires_at`,
      [code],
    );
    async function getExpiry() {
      const { rows } = await db.query('SELECT expires_at FROM sessions WHERE id = $1', [session.id]);
      return rows[0].expires_at;
    }

    const read = await request(host, 'GET', path, undefined, 200);
    assert.equal(read.cookie, null);
    assert.deepEqual(await getExpiry(), session.expires_at);

    const denied = await request(host, 'POST', path + '/start', undefined, 409);
    assert.equal(denied.data.code, 'ROOM_NOT_READY');
    assert.equal(denied.cookie, null);
    assert.deepEqual(await getExpiry(), session.expires_at);

    const changed = await request(host, 'PATCH', path, { rounds: 7 }, 200);
    assert.equal(changed.cookie.split(';')[0], host);
    assert.match(changed.cookie, /Max-Age=86400/);
    assert.ok((await getExpiry()) > session.expires_at);
    assert.equal(changed.data.publicSeq, read.data.publicSeq + 1);
  });

  it('enforces host permissions, transfers ownership and closes the empty lobby', async () => {
    const { host, path } = await lobby();
    const first = await guest();
    const second = await guest();
    await request(host, 'POST', path + '/start', undefined, 409);
    await request(first, 'POST', path + '/join', { displayName: 'Owl' }, 200);
    await request(second, 'POST', path + '/join', { displayName: 'Cat' }, 200);
    await request(first, 'PATCH', path, { rounds: 7 }, 403);
    await request(first, 'POST', path + '/start', undefined, 403);
    const updated = await request(host, 'PATCH', path, { rounds: 7 }, 200);
    assert.equal(updated.data.rounds, 7);
    assert.equal(updated.data.canStart, true);
    await request(host, 'POST', path + '/leave', undefined, 204);
    await request(host, 'GET', path, undefined, 403);
    const next = await request(first, 'PATCH', path, { rounds: 3 }, 200);
    assert.equal(next.data.players[0].isHost, true);
    assert.equal(next.data.canStart, false);
    await request(second, 'POST', path + '/leave', undefined, 204);
    await request(first, 'POST', path + '/leave', undefined, 204);
    await request(first, 'GET', path, undefined, 404);
  });

  it('serializes joins across two rooms for one session', async () => {
    const { path } = await lobby();
    const other = await lobby();
    const player = await guest();
    const joins = await Promise.all(
      [path, other.path].map((p) => request(player, 'POST', p + '/join', { displayName: 'Frog' })),
    );
    assert.deepEqual(joins.map((r) => r.status).sort(), [200, 409]);
    assert.equal(joins.find((r) => r.status === 409).data.code, 'ALREADY_IN_ROOM');
  });

  it('admits only one eighth player and creates exactly one AI on concurrent starts', async () => {
    const { host, path, code } = await lobby();
    const guests = await Promise.all(Array.from({ length: 8 }, guest));
    const join = (cookie, i) => request(cookie, 'POST', path + '/join', { displayName: 'Guest' + i });
    const results = await Promise.all(guests.map(join));
    assert.equal(results.filter((r) => r.status === 200).length, 7);
    const rejected = results.findIndex((r) => r.status === 409);
    assert.equal(results[rejected].data.code, 'ROOM_FULL');
    const roster = await request(host, 'GET', path, undefined, 200);
    assert.equal(roster.data.players.length, 8);
    const start = () => request(host, 'POST', path + '/start', undefined, 200);
    const [a, b] = await Promise.all([start(), start()]);
    assert.deepEqual(a.data, b.data);
    assert.deepEqual(a.data, { code, rounds: 5, phase: 'prepare', status: 'running', publicSeq: 9 });
    const ai = await db.query(
      "SELECT p.id FROM participants p JOIN rooms r ON p.room_id = r.id WHERE r.code = $1 AND kind = 'ai'",
      [code],
    );
    assert.equal(ai.rowCount, 1);
    await request(host, 'PATCH', path, { rounds: 3 }, 409);
    await request(host, 'POST', path + '/leave', undefined, 204);
    assert.equal((await join(guests[rejected], rejected)).data.code, 'ROOM_CLOSED');
    assert.deepEqual((await join(host, 10)).data, a.data);
  });

  it('blocks an offline lobby seat, then permits a three-human start on return', async () => {
    const { host, path, code } = await lobby();
    const owl = await guest();
    await request(owl, 'POST', path + '/join', { displayName: 'Owl' }, 200);
    await request(await guest(), 'POST', path + '/join', { displayName: 'Bear' }, 200);
    await db.query(
      `UPDATE participants SET disconnected_at = now()
      WHERE room_id = (SELECT id FROM rooms WHERE code = $1) AND display_name = 'Owl'`,
      [code],
    );
    await request(host, 'POST', path + '/start', undefined, 409);
    await request(owl, 'POST', path + '/join', { displayName: 'Owl' }, 200);
    await request(host, 'POST', path + '/start', undefined, 200);
  });

  const expiryCases = [
    { method: 'GET', lock: 'room' },
    { method: 'POST', lock: 'room' },
    { method: 'POST', lock: 'participants' },
  ];
  for (const { method, lock } of expiryCases) {
    const action = method === 'GET' ? 'read' : 'start';
    it(`rejects a room ${action} if the room expires while waiting for the ${lock} lock`, async () => {
      const { host, path, code } = await lobby();
      await request(await guest(), 'POST', path + '/join', { displayName: 'Owl' }, 200);
      await request(await guest(), 'POST', path + '/join', { displayName: 'Bear' }, 200);
      const blocker = await db.connect();
      let pending;
      try {
        await blocker.query(
          "UPDATE rooms SET expires_at = clock_timestamp() + interval '1 second' WHERE code = $1",
          [code],
        );
        await blocker.query('BEGIN');
        if (lock === 'participants') {
          // Allow the roster read but block the following INSERT until the deadline passes.
          await blocker.query('LOCK TABLE participants IN SHARE MODE');
        } else {
          await blocker.query('SELECT id FROM rooms WHERE code = $1 FOR UPDATE', [code]);
        }
        pending = request(host, method, method === 'GET' ? path : path + '/start');

        await blocker.query(
          'SELECT pg_sleep(EXTRACT(EPOCH FROM expires_at - clock_timestamp())) FROM rooms WHERE code = $1',
          [code],
        );
        const waiting = await blocker.query(
          'SELECT 1 FROM pg_locks WHERE NOT granted AND pg_backend_pid() = ANY(pg_blocking_pids(pid))',
        );
        assert.ok(waiting.rowCount, 'the request must be blocked when the room expires');
      } finally {
        await blocker.query('ROLLBACK');
        blocker.release();
      }

      const response = await pending;
      assert.equal(response.status, 404);
      assert.equal(response.data.code, 'ROOM_NOT_FOUND');
      assert.equal(response.cookie, null);
      const { rows } = await db.query(
        `SELECT status, phase, public_seq, expires_at <= clock_timestamp() AS expired,
                EXISTS (SELECT 1 FROM participants WHERE room_id = rooms.id AND kind = 'ai') AS has_ai
         FROM rooms WHERE code = $1`,
        [code],
      );
      assert.deepEqual(rows[0], { status: 'lobby', phase: null, public_seq: '3', expired: true, has_ai: false });
    });
  }

  it('rejects expired data before cleanup and removes it afterward', async () => {
    const { host, path, code } = await lobby();
    await db.query(
      `UPDATE rooms SET created_at = now() - interval '2 hours',
      expires_at = now() - interval '1 minute' WHERE code = $1`,
      [code],
    );
    await request(host, 'GET', path, undefined, 404);
    await db.query(
      `UPDATE sessions SET created_at = now() - interval '2 days',
      expires_at = now() - interval '1 day'
      WHERE id IN (SELECT session_id FROM participants JOIN rooms ON rooms.id = room_id WHERE code = $1)`,
      [code],
    );
    await request(host, 'GET', path, undefined, 401);
    const replacement = await request(host, 'POST', '/sessions', undefined, 201);
    assert.notEqual(replacement.cookie.split(';')[0], host);
    await removeExpired(db);
    assert.equal((await db.query('SELECT id FROM rooms WHERE code = $1', [code])).rowCount, 0);
    assert.equal((await db.query('SELECT id FROM sessions WHERE expires_at <= now()')).rowCount, 0);
  });
});
