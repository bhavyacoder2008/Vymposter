import assert from 'node:assert/strict';
import test from 'node:test';
import { loadConfig } from '../src/config/index.js';

const DATABASE_URL = 'postgresql://localhost/vymposter';

test('configuration accepts both PostgreSQL schemes and parses the port', () => {
  assert.deepEqual(loadConfig({ DATABASE_URL }), { PORT: 3000, DATABASE_URL });
  const config = loadConfig({ DATABASE_URL: 'postgres://localhost/test', PORT: '4000' });
  assert.equal(config.PORT, 4000);
});

test('invalid settings report only field names', () => {
  for (const url of [undefined, 'postgres:bad', 'postgres://', 'https://private@example.com']) {
    assert.throws(
      () => loadConfig({ DATABASE_URL: url }),
      (error) => {
        assert.match(error.message, /DATABASE_URL/);
        assert.doesNotMatch(error.message, /private/);
        return true;
      },
    );
  }
  for (const PORT of ['0', '3.5', '65536', 'abc']) {
    assert.throws(() => loadConfig({ DATABASE_URL, PORT }), /PORT/);
  }
});
