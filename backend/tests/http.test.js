import assert from 'node:assert/strict'
import { once } from 'node:events'
import test from 'node:test'
import { z } from 'zod'
import { createApp } from '../src/app.js'
import { validateBody } from '../src/middleware/validate.js'

async function serve(t, query) {
  const server = createApp({ query }).listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => new Promise(resolve => server.close(resolve)))
  return `http://127.0.0.1:${server.address().port}/api/v1`
}

test('health is independent of PostgreSQL and readiness checks the pool', async t => {
  const query = t.mock.fn(async () => {})
  const api = await serve(t, query)
  const health = await fetch(`${api}/health`)
  assert.equal(health.status, 200)
  assert.deepEqual(await health.json(), { status: 'ok' })
  assert.equal(health.headers.get('x-powered-by'), null)
  assert.equal(health.headers.get('x-content-type-options'), 'nosniff')
  assert.equal(query.mock.callCount(), 0)

  const ready = await fetch(`${api}/ready`)
  assert.equal(ready.status, 200)
  assert.deepEqual(await ready.json(), { status: 'ready' })
  assert.equal(query.mock.callCount(), 1)
  assert.deepEqual(query.mock.calls[0].arguments, ['SELECT 1'])
})

test('database outages return 503 without disclosing connection details', async t => {
  const log = t.mock.method(console, 'error', () => {})
  const api = await serve(t, async () => { throw new Error('private connection details') })
  const response = await fetch(`${api}/ready`)
  assert.equal(response.status, 503)
  assert.deepEqual(await response.json(), { code: 'DB_UNAVAILABLE', message: 'Database unavailable.' })
  assert.doesNotMatch(JSON.stringify(log.mock.calls[0].arguments), /private/)
  assert.equal((await fetch(`${api}/health`)).status, 200)
})

test('unknown routes, malformed JSON and oversized requests return JSON errors', async t => {
  const api = await serve(t)
  for (const [body, status, code] of [
    ['{}', 404, 'NOT_FOUND'],
    ['{', 400, 'INVALID_JSON'],
    [JSON.stringify({ text: 'x'.repeat(16384) }), 413, 'BODY_TOO_LARGE'],
  ]) {
    const response = await fetch(`${api}/missing`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
    })
    assert.equal(response.status, status)
    assert.equal((await response.json()).code, code)
  }
})

test('body validation passes parsed fields and rejects invalid input', t => {
  const validate = validateBody(z.object({ name: z.string().trim().min(1) }))
  const next = t.mock.fn()
  const req = { body: { name: '  Fox ', extra: true } }
  validate(req, null, next)
  assert.deepEqual(req.body, { name: 'Fox' })

  const res = { status: t.mock.fn(() => res), json: t.mock.fn() }
  validate({ body: { name: '  ' } }, res, next)
  assert.equal(res.status.mock.calls[0].arguments[0], 400)
  assert.deepEqual(res.json.mock.calls[0].arguments[0].fields, ['name'])
  assert.equal(next.mock.callCount(), 1)
})

test('invalid room inputs and cross-origin writes fail before database access', async t => {
  const api = await serve(t)
  for (const body of [
    {}, { displayName: '  ' }, { displayName: 'x'.repeat(25) }, { displayName: 'x\0y' },
    { displayName: 'Owl', rounds: 4 }, { displayName: 'Owl', isHost: true },
  ]) {
    const response = await fetch(api + '/rooms', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    })
    assert.equal(response.status, 400)
    assert.equal((await response.json()).code, 'INVALID_BODY')
  }
  assert.equal((await fetch(api + '/rooms/abc')).status, 400)
  assert.equal((await fetch(api + '/rooms/%ZZ')).status, 400)
  const denied = await fetch(api + '/sessions', {
    method: 'POST',
    headers: { origin: 'https://other.example' },
  })
  assert.equal(denied.status, 403)
  assert.equal((await denied.json()).code, 'INVALID_ORIGIN')
})

test('room admission requests share a rate limit', async t => {
  const api = await serve(t)
  for (let i = 0; i < 60; i++) {
    const response = await fetch(api + '/rooms/ABC123/join', { method: 'POST' })
    assert.equal(response.status, 400)
    await response.json()
  }
  const limited = await fetch(api + '/rooms', { method: 'POST' })
  assert.equal(limited.status, 429)
  assert.equal((await limited.json()).code, 'TOO_MANY_REQUESTS')
})
