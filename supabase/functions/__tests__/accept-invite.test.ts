import { beforeEach, describe, expect, it } from 'vitest';
import { FakeSupabase, json, loadHandler, req } from './harness';

let fake: FakeSupabase;
const run = async (body?: unknown, opts?: Parameters<typeof req>[1]) =>
  (await loadHandler('accept-invite', fake))(req(body, opts));

beforeEach(() => {
  fake = new FakeSupabase();
  fake.userResult = { data: { user: { id: 'verified-user', email: 'person@example.com' } }, error: null };
  fake.on('accept_invitation_atomic.rpc', { data: {
    tenant_id: 'tenant-1', role_bundle: 'company_admin', modules_granted: ['hr'], finance_role_granted: 'finance',
  } });
});

describe('accept-invite: authenticated transactional boundary', () => {
  it('401 without authorization and performs no writes', async () => {
    expect((await run({}, { auth: null })).status).toBe(401);
    expect(fake.calls).toHaveLength(0);
  });
  it('401 with invalid session', async () => {
    fake.userResult = { data: { user: null }, error: { message: 'expired' } };
    expect((await run()).status).toBe(401);
    expect(fake.calls).toHaveLength(0);
  });
  it('400 for an identity with no email', async () => {
    fake.userResult = { data: { user: { id: 'verified-user', email: null } }, error: null };
    expect((await run()).status).toBe(400);
    expect(fake.calls).toHaveLength(0);
  });
  it('preflight does not authenticate or invoke RPC', async () => {
    expect((await run(undefined, { method: 'OPTIONS', auth: null })).status).toBe(200);
    expect(fake.calls).toHaveLength(0);
  });
  it('rejects non-POST requests without database access', async () => {
    expect((await run(undefined, { method: 'GET' })).status).toBe(405);
    expect(fake.calls).toHaveLength(0);
  });
  it('only passes the verified identity to one service RPC; ignores browser grants and ids', async () => {
    const res = await run({ user_id: 'victim', tenant_id: 'attacker', role_bundle: 'company_admin', invitation_id: 'other' });
    expect(res.status).toBe(200);
    expect(fake.calls).toEqual([expect.objectContaining({
      table: 'accept_invitation_atomic', op: 'rpc', client: 'service', payload: { p_user_id: 'verified-user' },
    })]);
    expect(await json(res)).toMatchObject({ tenant_id: 'tenant-1', role_bundle: 'company_admin' });
  });
  it('does not parse or trust a request body for acceptance', async () => {
    expect((await run(undefined, { rawBody: '{bad json' })).status).toBe(200);
    expect(fake.calls).toHaveLength(1);
  });
  it('preserves idempotent routing metadata without creating any client-side grants', async () => {
    fake.on('accept_invitation_atomic.rpc', { data: { message: 'Invitation already accepted', tenant_id: 'tenant-1', role_bundle: 'company_admin' } });
    expect(await json(await run())).toMatchObject({ message: 'Invitation already accepted', role_bundle: 'company_admin' });
    expect(fake.calls).toHaveLength(1);
  });
  it.each([
    ['P0002', 404], ['42501', 403], ['23505', 409], ['40001', 409], ['22023', 400], ['XX000', 500],
  ])('maps SQLSTATE %s to %s without leaking SQL details', async (code, status) => {
    fake.on('accept_invitation_atomic.rpc', { error: { code, message: 'private SQL details' } });
    const res = await run();
    expect(res.status).toBe(status);
    expect(JSON.stringify(await json(res))).not.toContain('private SQL details');
    expect(fake.calls).toHaveLength(1);
  });
  it('500 if RPC returns no result', async () => {
    fake.on('accept_invitation_atomic.rpc', { data: null });
    expect((await run()).status).toBe(500);
  });
});
