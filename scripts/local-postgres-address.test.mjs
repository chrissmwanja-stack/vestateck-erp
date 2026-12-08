import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { assertLocalPostgresAddress as check } from './local-postgres-address.mjs';

for (const address of ['', '127.0.0.1', '127.12.3.4', '::1']) {
  test(`accept socket/loopback ${JSON.stringify(address)}`, () => check(address, {}));
}
for (const address of ['172.18.0.2', '10.0.0.2', '192.168.1.2', '203.0.113.8', '::ffff:172.18.0.2']) {
  test(`reject unpinned address ${address}`, () => assert.throws(() => check(address, {}), /Server is not local/));
}
for (const address of ['172.18.0.2', '10.0.0.2', '192.168.1.2']) {
  test(`accept exact inspected Docker address ${address}`, () => check(address, { PGHOST: '127.0.0.1', PGLOCAL_CONTAINER_ADDRESS: address }));
}
test('reject different private address even when a container is pinned', () => {
  assert.throws(() => check('172.18.0.3', { PGHOST: '127.0.0.1', PGLOCAL_CONTAINER_ADDRESS: '172.18.0.2' }), /Server is not local/);
});
for (const expected of ['203.0.113.8', '172.32.0.2', '172.15.0.2', '172.18.0.2,10.0.0.2', '172.18.0.2\n172.18.0.3', '172.18.0.2/16', "172.18.0.2';select 1;--", '::1']) {
  test(`reject invalid/nonprivate pin ${JSON.stringify(expected)}`, () => {
    assert.throws(() => check(expected, { PGHOST: '127.0.0.1', PGLOCAL_CONTAINER_ADDRESS: expected }), /one inspected private IPv4/);
  });
}
for (const host of ['production.example.test', '/tmp', '', '127.0.0.1,production.example.test']) {
  test(`container pin cannot authorize PGHOST ${JSON.stringify(host)}`, () => {
    assert.throws(() => check('172.18.0.2', { PGHOST: host, PGLOCAL_CONTAINER_ADDRESS: '172.18.0.2' }), /explicit loopback/);
  });
}

// PostgreSQL casts inet to text WITH /32 or /128. Keep these consumers
// using host(inet) so exact IP comparison receives a bare address.
for (const name of ['test-manual-journal-concurrency.mjs', 'verify-local-restore.mjs']) {
  test(`${name} queries a bare PostgreSQL server address, not inet::text`, () => {
    const source = readFileSync(new URL(`./${name}`, import.meta.url), 'utf8');
    assert.match(source, /assertLocalPostgresAddress\(sql\("select coalesce\(host\(inet_server_addr\(\)\), ''\)"\)\)/);
    assert.doesNotMatch(source, /inet_server_addr\(\)::text/);
  });
}
