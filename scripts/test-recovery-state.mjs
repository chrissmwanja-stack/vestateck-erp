#!/usr/bin/env node
// PostgreSQL 17+ integration checks. LOCAL scratch DB only: *_restore_test.
// Creates a synthetic journal and bigint sequence in that DB,
// then creates/drops its OWN random-named local clones. Never drops the source.
// Run: PGDATABASE=recovery_state_restore_test node scripts/test-recovery-state.mjs
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const source = process.env.PGDATABASE ?? '';
const host = process.env.PGHOST ?? '';
assert(/^[a-z0-9_]+_restore_test$/.test(source), 'Source must be an explicit local *_restore_test database');
assert(['', 'localhost', '127.0.0.1', '::1'].includes(host) || (host.startsWith('/') && !host.includes(',')), 'Only local hosts/sockets allowed');
assert(!process.env.PGSERVICE && !process.env.PGSERVICEFILE && !process.env.PGHOSTADDR && !process.env.PGOPTIONS, 'Connection overrides forbidden');
const tool = fileURLToPath(new URL('./verify-local-restore.mjs', import.meta.url));
const dir = mkdtempSync(join(tmpdir(), 'recovery-state-'));
const tag = randomUUID().replaceAll('-', '').slice(0, 12);
const sequence = `restore_probe_${tag}`;
const env = (database) => ({ ...process.env, PGDATABASE: database });
function run(command, args, database = source, input, expected = 0) {
  const result = spawnSync(command, args, { env: env(database), input, encoding: 'utf8', timeout: 180000, maxBuffer: 32 * 1024 * 1024 });
  assert.equal(result.status, expected, `${command} failed; private details: ${result.error?.message ?? result.stderr}`);
  return result;
}
const sql = (text, database = source) => run('psql', ['-XqAt', '-v', 'ON_ERROR_STOP=1'], database, text).stdout.trim();
function cli(database, args, expected = 0) { return run(process.execPath, [tool, ...args], database, undefined, expected); }
// The hosted-style Supabase postgres role is intentionally restricted. These
// isolated catalog-drift/clone tests need the LOCAL stack administrator. Refuse
// before any fixture write instead of granting privileges to application roles.
assert.equal(sql('select rolsuper from pg_roles where rolname=current_user'), 't',
  'Recovery integration requires a local superuser (Supabase CI: PGUSER=supabase_admin); do not broaden application/schema grants');
// Tool's stronger connected-server check must pass BEFORE the first write/clone.
cli(source, ['security-manifest', join(dir, 'preflight.json')]);
assert.equal(sql('select current_database()'), source);
sql(`begin;
  create sequence public.${sequence} as bigint start 9007199254740993 increment 7 cache 1;
  do $$ declare tenant uuid := gen_random_uuid(); bank uuid; equity uuid;
  begin
      insert into public.tenants(id,name) values(tenant,'Synthetic recovery state drill');
      insert into public.gl_accounts(tenant_id,account_code,name,account_type) values(tenant,'RS-1000','Drill bank','asset') returning id into bank;
      insert into public.gl_accounts(tenant_id,account_code,name,account_type) values(tenant,'RS-3200','Drill equity','equity') returning id into equity;
      perform public.post_journal_entry(tenant,'opening_balance',null,public.business_today(),'Synthetic recovery integrity fixture',
        jsonb_build_array(jsonb_build_object('gl_account_id',bank,'debit',100),jsonb_build_object('gl_account_id',equity,'credit',100)));
  end $$;
  commit;`);
const content = join(dir, 'content.json'), security = join(dir, 'security.json');
cli(source, ['manifest', content]);
cli(source, ['security-manifest', security]);
const baseline = JSON.parse(readFileSync(content, 'utf8'));
const probe = baseline.sequences.find((s) => s.name === sequence);
assert.equal(probe.last_value, '9007199254740993');
assert.equal(probe.is_called, false);
const clones = new Set();
let passed = 0;
function withClone(name, body) {
  const database = `audit_${tag}_${passed}_restore_test`;
  run('createdb', ['--template', source, '--', database]);
  clones.add(database);
  try { body(database); passed++; console.log(`PASS: ${name}`); }
  finally { run('dropdb', ['--', database]); clones.delete(database); }
}
function auditFails(database, label, sections) {
  const output = join(dir, `${label}.json`);
  cli(database, ['audit-security', security, output], 1);
  const evidence = JSON.parse(readFileSync(output, 'utf8'));
  assert.equal(evidence.result, 'FAIL_SECURITY_BASELINE_MISMATCH');
  for (const section of sections) assert(evidence.differing_sections.includes(section), `Missing security drift: ${section}`);
}
try {
  withClone('unchanged clone matches data, bigint sequence and security baseline', (db) => {
    cli(db, ['verify', content, join(dir, 'good-content.json')]);
    cli(db, ['audit-security', security, join(dir, 'good-security.json')]);
    assert.equal(JSON.parse(readFileSync(join(dir, 'good-security.json'), 'utf8')).result, 'PASS_LOCAL_SECURITY_BASELINE_MATCH_ONLY');
  });
  withClone('sequence last_value drift is detected without changing data', (db) => {
    sql(`select setval('public.${sequence}',9007199254741000,false);`, db);
    const r = cli(db, ['verify', content, join(dir, 'bad-sequence-result.json')], 1);
    assert.match(r.stderr, /Sequence state/);
  });
  withClone('sequence is_called drift is detected', (db) => {
    sql(`select setval('public.${sequence}',9007199254740993,true);`, db);
    const r = cli(db, ['verify', content, join(dir, 'bad-is-called-result.json')], 1);
    assert.match(r.stderr, /Sequence state/);
  });
  withClone('client grant drift is detected despite matching table data', (db) => {
    assert.equal(sql("select has_table_privilege('anon','public.app_users','SELECT')", db), 'f');
    sql('grant select on public.app_users to anon;', db);
    cli(db, ['verify', content, join(dir, 'grant-data-still-match.json')]);
    auditFails(db, 'grant-drift', ['acl', 'effective']);
  });
  withClone('RLS disabled is detected', (db) => {
    assert.equal(sql("select relrowsecurity from pg_class where oid='public.app_users'::regclass", db), 't');
    sql('alter table public.app_users disable row level security;', db);
    auditFails(db, 'rls-drift', ['relations']);
  });
  withClone('extra permissive policy is detected', (db) => {
    sql('create policy restore_probe on public.app_users for select to anon using (true);', db);
    auditFails(db, 'policy-drift', ['policies']);
  });
  withClone('SECURITY DEFINER flag drift is detected', (db) => {
    sql('alter function public.accept_invitation_atomic(uuid) security invoker;', db);
    auditFails(db, 'function-drift', ['functions']);
  });
  withClone('global function-default drift is detected', (db) => {
    sql('alter default privileges for role postgres grant execute on functions to public;', db);
    auditFails(db, 'default-drift', ['default_entries', 'defaults']);
  });
  withClone('disabled journal immutability trigger is detected', (db) => {
    sql('alter table public.journal_entry_lines disable trigger no_update_journal_entry_lines;', db);
    auditFails(db, 'trigger-drift', ['triggers']);
  });
  // A malformed legacy manifest must not silently bypass the new sequence check.
  const legacy = join(dir, 'legacy.json');
  writeFileSync(legacy, JSON.stringify({ ...baseline, format: 1 }), { mode: 0o600 });
  const r = cli(source, ['verify', legacy, join(dir, 'legacy-result.json')], 1);
  assert.match(r.stderr, /format 2 required/);
  passed++;
  console.log('PASS: legacy content manifest requires explicit regeneration');
  console.log(`ALL PASS: ${passed} local recovery-state scenarios. Private evidence: ${dir}`);
} finally {
  for (const db of clones) run('dropdb', ['--if-exists', '--', db]);
  // This sequence belongs only to this test; do not remove existing/source data.
  sql(`drop sequence if exists public.${sequence};`);
}
