// LOCAL/CI ONLY. Two real psql sessions prove accept/revoke and retry serialization.
// Requires a fully migrated disposable *_invitation_test database. No live URLs.
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';

const host = process.env.PGHOST ?? '';
assert(!process.env.PGSERVICE && !process.env.PGSERVICEFILE && !process.env.PGHOSTADDR, 'Service/host-address overrides are forbidden');
assert(/^[a-z0-9_]+_invitation_test$/.test(process.env.PGDATABASE ?? ''), 'Use a disposable *_invitation_test database');
assert(host === '' || ['localhost','127.0.0.1','::1'].includes(host) || (host.startsWith('/') && !host.includes(',')), 'Only local PostgreSQL is allowed');
const args = ['-XqAt', '-v', 'ON_ERROR_STOP=1'];
const quote = (s) => `'${s.replaceAll("'", "''")}'`;
function sql(text) {
  const r = spawnSync('psql', args, { input: text, encoding: 'utf8', timeout: 15000 });
  assert.equal(r.status, 0, r.stderr || r.error?.message);
  return r.stdout.trim();
}
assert(sql('select current_database()').endsWith('_invitation_test'), 'Connected to wrong database');
const tenant = randomUUID(), admin = randomUUID();
const cases = Array.from({ length: 3 }, () => ({ user: randomUUID(), invite: randomUUID() }));
const asAdmin = `set local role authenticated; set local request.jwt.claims = ${quote(JSON.stringify({ sub: admin, role: 'authenticated' }))};`;
const accept = (c) => `set local role service_role; select public.accept_invitation_atomic('${c.user}');`;
const revoke = (c) => `${asAdmin} select public.revoke_invitation('${c.invite}');`;
const children = new Set();
function session(statement, name, hold = false) {
  const child = spawn('psql', args, { env: { ...process.env, PGAPPNAME: name }, stdio: ['pipe','pipe','pipe'] });
  children.add(child);
  let out = '', err = '', markReady;
  const ready = new Promise((resolve) => { markReady = resolve; });
  child.stdout.on('data', (b) => { out += b; if (out.includes('READY')) markReady(); });
  child.stderr.on('data', (b) => { err += b; });
  const done = new Promise((resolve) => {
    child.on('error', (e) => { err += e.message; });
    child.on('close', (code) => { children.delete(child); resolve({ code, out, err }); });
  });
  child.stdin.write(`begin; set local statement_timeout = '12s'; ${statement}\n`);
  if (hold) child.stdin.write('\\echo READY\n');
  else child.stdin.end('commit;\n');
  return { child, done, ready };
}
async function ready(s) {
  await Promise.race([s.ready, s.done.then((r) => { throw new Error(r.err || 'Session exited before barrier'); }), delay(8000).then(() => { throw new Error('Session barrier timed out'); })]);
}
async function blocked(name) {
  for (let i = 0; i < 200; i++) {
    if (sql(`select exists(select 1 from pg_stat_activity where application_name = ${quote(name)} and wait_event_type = 'Lock')`) === 't') return;
    await delay(20);
  }
  throw new Error(`Expected ${name} to block on the winning transaction`);
}
function state(c) {
  return JSON.parse(sql(`select json_build_object('status',(select status from invitations where id='${c.invite}'),
    'users',(select count(*) from app_users where id='${c.user}'),
    'roles',(select count(*) from staff_roles where user_id='${c.user}'),
    'finance',(select count(*) from finance_team_members where user_id='${c.user}'))`));
}
try {
  sql(`begin;
    insert into tenants(id,name,status) values ('${tenant}','Invitation concurrency fixture','active');
    insert into auth.users(id,email,email_confirmed_at,aud,role) values ('${admin}','admin-${admin}@test.local',now(),'authenticated','authenticated');
    insert into app_users(id,tenant_id,name,email,is_company_admin) values ('${admin}','${tenant}','Inviter','admin-${admin}@test.local',true);
    insert into tenant_modules(tenant_id,module) values ('${tenant}','hr');
    ${cases.map((c) => `insert into auth.users(id,email,email_confirmed_at,aud,role) values ('${c.user}','invite-${c.user}@test.local',now(),'authenticated','authenticated');
    insert into invitations(id,tenant_id,email,invited_by,role_bundle,modules_and_roles,finance_role) values
      ('${c.invite}','${tenant}','invite-${c.user}@test.local','${admin}','member','[{"module":"hr","role":"member"}]','finance');`).join('\n')}
    commit;`);

  // Revoke gets the invitation lock first. Acceptance must wait then grant nothing.
  {
    const c = cases[0], first = session(revoke(c), 'invite-revoke-first', true);
    await ready(first);
    const second = session(accept(c), 'invite-accept-loser');
    await blocked('invite-accept-loser');
    first.child.stdin.end('commit;\n');
    assert.equal((await first.done).code, 0);
    const loser = await second.done;
    assert.notEqual(loser.code, 0);
    assert.match(loser.err, /INVITATION_NOT_PENDING/);
    assert.deepEqual(state(c), { status: 'revoked', users: 0, roles: 0, finance: 0 });
    console.log('PASS: revoke wins; blocked acceptance grants nothing');
  }
  // Acceptance gets the lock first. Revoke must re-read accepted and refuse.
  {
    const c = cases[1], first = session(accept(c), 'invite-accept-first', true);
    await ready(first);
    const second = session(revoke(c), 'invite-revoke-loser');
    await blocked('invite-revoke-loser');
    first.child.stdin.end('commit;\n');
    assert.equal((await first.done).code, 0);
    const loser = await second.done;
    assert.notEqual(loser.code, 0);
    assert.match(loser.err, /Only pending invitations/);
    assert.deepEqual(state(c), { status: 'accepted', users: 1, roles: 1, finance: 1 });
    console.log('PASS: acceptance wins; blocked revoke cannot overwrite accepted');
  }
  // Same identity, simultaneous accepts: the second is an idempotent retry.
  {
    const c = cases[2], first = session(accept(c), 'invite-retry-first', true);
    await ready(first);
    const second = session(accept(c), 'invite-retry-second');
    await blocked('invite-retry-second');
    first.child.stdin.end('commit;\n');
    assert.equal((await first.done).code, 0);
    const retry = await second.done;
    assert.equal(retry.code, 0, retry.err);
    assert.match(retry.out, /Invitation already accepted/);
    assert.deepEqual(state(c), { status: 'accepted', users: 1, roles: 1, finance: 1 });
    console.log('PASS: concurrent acceptance is idempotent; no duplicate grants');
  }
} finally {
  for (const child of children) child.kill('SIGTERM');
  // This is a disposable DB, but clean fixtures even on an assertion failure.
  sql(`begin;
    delete from invitations where tenant_id='${tenant}';
    delete from finance_team_members where tenant_id='${tenant}';
    delete from staff_roles where tenant_id='${tenant}';
    delete from app_users where tenant_id='${tenant}';
    delete from auth.users where id in (${[admin,...cases.map((c) => c.user)].map(quote).join(',')});
    delete from tenants where id='${tenant}';
    commit;`);
}
