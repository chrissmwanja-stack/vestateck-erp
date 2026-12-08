// No DB executables on PATH: every case must be refused before connecting.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const script = fileURLToPath(new URL('./test-manual-journal-concurrency.mjs', import.meta.url));
const clean = { PATH: '', PGHOST: '127.0.0.1', PGDATABASE: 'guard_journal_test' };
const cases = [
  ['ordinary database', { PGDATABASE: 'postgres' }, /disposable/],
  ['database URL', { PGDATABASE: 'postgresql://localhost/postgres' }, /disposable/],
  ['remote host', { PGHOST: 'production.example.test' }, /Only local/],
  ['socket plus remote fallback', { PGHOST: '/tmp,production.example.test' }, /Only local/],
  ['multiple hosts', { PGHOST: '127.0.0.1,production.example.test' }, /Only local/],
  ['host-address override', { PGHOSTADDR: '192.0.2.1' }, /overrides/],
  ['service override', { PGSERVICE: 'production' }, /overrides/],
  ['service file override', { PGSERVICEFILE: '/tmp/example' }, /overrides/],
  ['connection options', { PGOPTIONS: '-c role=postgres' }, /overrides/],
];
for (const [name, override, expected] of cases) {
  test(`manual-journal runner refuses ${name} before connecting`, () => {
    const r = spawnSync(process.execPath, [script], { env: { ...clean, ...override }, encoding: 'utf8' });
    assert.equal(r.status, 1);
    assert.match(r.stderr, expected);
    assert.doesNotMatch(r.stderr, /spawnSync psql|ENOENT/);
  });
}
