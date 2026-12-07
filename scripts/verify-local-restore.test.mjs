// Guard regressions deliberately have no PostgreSQL binaries on PATH: a failed
// guard must exit before attempting any connection or executing archive SQL.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const script = fileURLToPath(new URL('./verify-local-restore.mjs', import.meta.url));
const clean = { PATH: '', PGHOST: '127.0.0.1', PGDATABASE: 'guard_restore_test' };
const cases = [
  ['remote host', { PGHOST: 'production.example.test' }, /Only a local/],
  ['multiple hosts', { PGHOST: '127.0.0.1,production.example.test' }, /Only a local/],
  ['socket plus remote fallback', { PGHOST: '/tmp,production.example.test' }, /Only a local/],
  ['URL database', { PGDATABASE: 'postgresql://localhost/postgres' }, /disposable/],
  ['ordinary database', { PGDATABASE: 'postgres' }, /disposable/],
  ['host-address override', { PGHOSTADDR: '192.0.2.1' }, /overrides/],
  ['service override', { PGSERVICE: 'production' }, /overrides/],
  ['service file override', { PGSERVICEFILE: '/tmp/example' }, /overrides/],
  ['connection options', { PGOPTIONS: '-c role=postgres' }, /overrides/],
];
for (const [name, overrides, expected] of cases) {
  test(`refuses ${name} before any connection`, () => {
    const result = spawnSync(process.execPath, [script, 'manifest', 'unused.json'], { env: { ...clean, ...overrides }, encoding: 'utf8' });
    assert.equal(result.status, 1);
    assert.match(result.stderr, expected);
    assert.doesNotMatch(result.stderr, /psql failed/);
  });
}
test('requires explicit trusted archive acknowledgment before connecting', () => {
  const result = spawnSync(process.execPath, [script, 'restore', 'untrusted.dump', 'manifest.json', 'evidence.json', '--not-trusted'], { env: clean, encoding: 'utf8' });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /trusted-archive/);
  assert.doesNotMatch(result.stderr, /psql failed/);
});

for (const mode of ['verify', 'security-manifest', 'audit-security']) {
  test(`${mode} refuses remote hosts before any connection`, () => {
    const args = mode === 'security-manifest' ? ['unused-security.json'] : ['baseline.json', 'unused-result.json'];
    const r = spawnSync(process.execPath, [script, mode, ...args], { env: { ...clean, PGHOST: 'production.example.test' }, encoding: 'utf8' });
    assert.equal(r.status, 1);
    assert.match(r.stderr, /Only a local/);
    assert.doesNotMatch(r.stderr, /psql failed/);
  });
}

// A Unix-socket prefix must not admit libpq's comma-separated remote fallback.
const localRunners = [
  ['test-ins-policy-cash-concurrency.ts', 'guard_cash_test'],
  ['test-ins-cancellation-concurrency.ts', 'guard_cash_test'],
  ['test-ins-cancellation-cash-concurrency.ts', 'guard_cash_test'],
  ['test-ins-coinsurance-concurrency.ts', 'guard_cash_test'],
  ['test-ins-commission-transfer-concurrency.ts', 'guard_transfer_test'],
  ['test-invitation-concurrency.mjs', 'guard_invitation_test'],
];
for (const [name, database] of localRunners) {
  test(`${name} refuses a socket plus remote fallback before connecting`, () => {
    const path = fileURLToPath(new URL(`./${name}`, import.meta.url));
    const r = spawnSync(process.execPath, [path], { env: { ...clean, PGHOST: '/tmp,production.example.test', PGDATABASE: database }, encoding: 'utf8' });
    assert.equal(r.status, 1);
    assert.match(r.stderr, /Only local PostgreSQL is allowed/);
    assert.doesNotMatch(r.stderr, /spawnSync psql|ENOENT/);
  });
}
