// Complement, never replace, the caller's PGHOST/database/override guards.
// Docker NAT can expose a loopback client endpoint while PostgreSQL sees its
// own bridge address. CI pins ONE address from the local container inspection.
import assert from 'node:assert/strict';
import { isIP } from 'node:net';

export function assertLocalPostgresAddress(address, env = process.env) {
  const expected = env.PGLOCAL_CONTAINER_ADDRESS ?? '';
  if (expected) {
    assert(isIP(expected) === 4 && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(expected),
      'PGLOCAL_CONTAINER_ADDRESS must be one inspected private IPv4 address');
    assert(['localhost', '127.0.0.1', '::1'].includes(env.PGHOST ?? ''),
      'Container address pin requires an explicit loopback PGHOST');
  }
  const loopback = address === '' || address === '::1' || (isIP(address) === 4 && address.startsWith('127.'));
  assert(loopback || (expected !== '' && address === expected),
    'Server is not local: expected socket/loopback or the exact inspected container address');
}
