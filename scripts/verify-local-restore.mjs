#!/usr/bin/env node
// LOCAL DISPOSABLE DRILL ONLY, not a production restore tool. Archives execute SQL.
// PGDATABASE=source_restore_test node scripts/verify-local-restore.mjs manifest manifest.json
// PGDATABASE=target_restore_test node scripts/verify-local-restore.mjs restore backup.dump manifest.json evidence.json --trusted-archive
// Additional read-only modes: verify, security-manifest, audit-security.
// A content/sequence PASS never implies a security PASS or recovery approval.
// Source must be quiescent between manifest and dump. Prepare platform/extension
// prerequisites in the empty target first. Schema/data are restored atomically;
// missing prerequisites, corrupt archives and mismatched content are fatal.
import assert from 'node:assert/strict';
import { assertLocalPostgresAddress } from './local-postgres-address.mjs';
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, statSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';

function run(command, args, input) {
  const result = spawnSync(command, args, { input, encoding: 'utf8', timeout: 180000, maxBuffer: 32 * 1024 * 1024 });
  assert.equal(result.status, 0, `${command} failed; keep logs private: ${result.error?.message ?? result.stderr}`);
  return result.stdout.trim();
}
const sql = (query) => run('psql', ['-XqAt', '-v', 'ON_ERROR_STOP=1'], query);
const ident = (s) => '"' + s.replaceAll('"', '""') + '"';
function localGuard() {
  assert(!process.env.PGSERVICE && !process.env.PGSERVICEFILE && !process.env.PGHOSTADDR && !process.env.PGOPTIONS,
    'Connection service, host-address and PGOPTIONS overrides are forbidden');
  const host = process.env.PGHOST ?? '';
  assert(['', 'localhost', '127.0.0.1', '::1'].includes(host) || (host.startsWith('/') && !host.includes(',')), 'Only a local PostgreSQL host/socket is allowed');
  assert(/^[a-z0-9_]+_restore_test$/.test(process.env.PGDATABASE ?? ''), 'Use an explicit disposable *_restore_test database');
  assert.equal(sql('select current_database()'), process.env.PGDATABASE, 'Wrong target database');
  assertLocalPostgresAddress(sql("select coalesce(host(inet_server_addr()), '')"));
}
function manifest() {
  // All table-content reads share one consistent MVCC snapshot. The external pg_dump
  // must be taken while the synthetic source is quiescent; this does not export
  // a pg_dump snapshot and must not be used to compare a changing live source.
  const raw = sql(`begin isolation level repeatable read read only;
    select json_build_object('tables',coalesce(json_agg(json_build_object('schema',n.nspname,'table',c.relname)
      order by n.nspname,c.relname),'[]'::json))
    from pg_class c join pg_namespace n on n.oid=c.relnamespace
    where n.nspname in ('public','auth','storage') and c.relkind in ('r','p') and not c.relispartition;
    commit;`);
  const names = JSON.parse(raw).tables;
  assert(names.some((t) => t.schema === 'public' && t.table === 'journal_entries'), 'Missing application schema');
  assert(names.some((t) => t.schema === 'auth' && t.table === 'users'), 'Missing auth schema');
  assert(names.some((t) => t.schema === 'storage' && t.table === 'objects'), 'Missing storage metadata schema');
  const statements = names.map((t) => {
    const table = `${ident(t.schema)}.${ident(t.table)}`;
    // Hashes only, never raw rows. Bounded to local drills; large datasets may
    // need a streaming verifier rather than this ordered aggregate.
    return `select json_build_object('schema',${quote(t.schema)},'table',${quote(t.table)},'rows',count(*),
      'content_md5',md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' order by md5(to_jsonb(t)::text)),''))) from ${table} t;`;
  });
  const lines = sql(`begin isolation level repeatable read read only; set local statement_timeout='120s'; ${statements.join('\n')} commit;`);
  const tables = lines.split('\n').filter(Boolean).map(JSON.parse);
  const invariants = JSON.parse(sql(`begin isolation level repeatable read read only;
    select json_build_object(
      'posted_entries',(select count(*) from public.journal_entries where status='posted'),
      'unbalanced_posted_entries',(select count(*) from (
        select e.id from public.journal_entries e left join public.journal_entry_lines l on l.journal_entry_id=e.id
        where e.status='posted' group by e.id having count(l.id)<2 or coalesce(sum(l.base_debit-l.base_credit),0)<>0
      ) q),
      'cross_tenant_journal_lines',(select count(*) from public.journal_entry_lines l join public.journal_entries e on e.id=l.journal_entry_id where l.tenant_id<>e.tenant_id),
      'orphan_app_users',(select count(*) from public.app_users a left join auth.users u on u.id=a.id where u.id is null),
      'invalid_indexes',(select count(*) from pg_index i join pg_class c on c.oid=i.indrelid join pg_namespace n on n.oid=c.relnamespace where n.nspname in ('public','auth','storage') and not i.indisvalid)
    ); commit;`));
  for (const [key, value] of Object.entries(invariants)) {
    if (key !== 'posted_entries') assert.equal(Number(value), 0, `Financial/integrity check failed: ${key}`);
  }
  assert(Number(invariants.posted_entries) > 0, 'A financial recovery drill needs posted financial fixture data');
  const sequenceNames = JSON.parse(sql(`select coalesce(json_agg(json_build_object('schema',n.nspname,'name',c.relname) order by n.nspname,c.relname),'[]'::json)
    from pg_class c join pg_namespace n on n.oid=c.relnamespace where c.relkind='S' and n.nspname in ('public','auth','storage');`));
  // Sequence state is non-MVCC; keep the source idle until the dump completes.
  // Preserve bigint values as STRINGS: JavaScript numbers lose precision above 2^53.
  const sequences = sequenceNames.length ? sql(`begin isolation level repeatable read read only;
    ${sequenceNames.map((q) => `select json_build_object('schema',${quote(q.schema)},'name',${quote(q.name)},
      'last_value',v.last_value::text,'is_called',v.is_called,'type',s.seqtypid::regtype::text,
      'start',s.seqstart::text,'increment',s.seqincrement::text,'minimum',s.seqmin::text,'maximum',s.seqmax::text,
      'cache',s.seqcache::text,'cycle',s.seqcycle,
      'owned_by',coalesce((select jsonb_agg(jsonb_build_object('table',format('%I.%I',n.nspname,c.relname),'column',a.attname,'dependency',d.deptype) order by n.nspname,c.relname,a.attname)
        from pg_depend d join pg_class c on c.oid=d.refobjid join pg_namespace n on n.oid=c.relnamespace
        join pg_attribute a on a.attrelid=c.oid and a.attnum=d.refobjsubid
        where d.classid='pg_class'::regclass and d.objid=s.seqrelid and d.refclassid='pg_class'::regclass and d.deptype in ('a','i')),'[]'::jsonb)) from ${ident(q.schema)}.${ident(q.name)} v
      join pg_sequence s on s.seqrelid=${quote(`${ident(q.schema)}.${ident(q.name)}`)}::regclass;`).join('\n')}
    commit;`).split('\n').filter(Boolean).map(JSON.parse) : [];
  return { format: 2, scope: 'quiescent-local-data-sequences-and-financial-integrity', tables, sequences, invariants };
}
function securityManifest() {
  return JSON.parse(sql(readFileSync(new URL('./restore-security-snapshot.sql', import.meta.url), 'utf8')));
}

// Explicit ACLs/default ACLs must survive the archive restore. Check critical
// application boundaries immediately; ownership remains a separate review
// because the archive intentionally uses --no-owner.
function verifyCriticalRestoredPrivileges() {
  const actual = JSON.parse(sql(\`select json_build_object(
    'anon_accept_invite', has_function_privilege('anon', 'public.accept_invitation_atomic(uuid)', 'EXECUTE'),
    'authenticated_accept_invite', has_function_privilege('authenticated', 'public.accept_invitation_atomic(uuid)', 'EXECUTE'),
    'service_accept_invite', has_function_privilege('service_role', 'public.accept_invitation_atomic(uuid)', 'EXECUTE'),
    'authenticated_app_users_select', has_table_privilege('authenticated', 'public.app_users', 'SELECT'),
    'anon_app_users_select', has_table_privilege('anon', 'public.app_users', 'SELECT')
  );\`));
  const expected = {
    anon_accept_invite: false,
    authenticated_accept_invite: false,
    service_accept_invite: true,
    authenticated_app_users_select: true,
    anon_app_users_select: false
  };
  assert.deepEqual(actual, expected,
    'Restored critical ACLs differ: service-only invitation RPC and authenticated app_users read boundary must be preserved');
}

function loadContentManifest(path) {
  const expected = JSON.parse(readFileSync(path, 'utf8'));
  assert.equal(expected.format, 2, 'Content manifest format 2 required; regenerate from the quiescent source to include sequences');
  assert(Array.isArray(expected.tables) && expected.tables.length > 0 && Array.isArray(expected.sequences), 'Malformed content manifest');
  return expected;
}
function verifyContent(expected, actual) {
  // Avoid dumping row fingerprints or the full baseline in failure logs.
  assert(isDeepStrictEqual(actual.tables, expected.tables), 'Table counts/content differ from the source manifest');
  assert(isDeepStrictEqual(actual.sequences, expected.sequences), 'Sequence state/definitions differ from the source manifest');
  assert(isDeepStrictEqual(actual.invariants, expected.invariants), 'Financial invariants differ from the source manifest');
}
function contentResult(actual) {
  return { result: 'PASS_LOCAL_CONTENT_AND_SEQUENCE_DRILL_ONLY', database: process.env.PGDATABASE,
    recorded_at: new Date().toISOString(), table_count: actual.tables.length, sequence_count: actual.sequences.length,
    total_rows: actual.tables.reduce((n, t) => n + Number(t.rows), 0), invariants: actual.invariants,
    exclusions: ['object ownership/owner remapping and full security-baseline review (run audit-security separately)', 'storage object bytes', 'project settings and secrets', 'email/login',
      'encrypted off-site backup retrieval/decryption', 'production RPO/RTO', 'professional sign-off and UAT'] };
}
function quote(s) { return "'" + s.replaceAll("'", "''") + "'"; }
function privateJson(path, data) {
  // Do not overwrite an existing artifact or accidentally follow a symlink.
  writeFileSync(path, JSON.stringify(data, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
}
try {
  const [mode, ...args] = process.argv.slice(2);
  const counts = { manifest: 1, restore: 4, verify: 2, 'security-manifest': 1, 'audit-security': 2 };
  assert(Object.hasOwn(counts, mode), 'Usage: manifest out.json | restore archive.dump manifest.json result.json --trusted-archive | verify manifest.json result.json | security-manifest baseline.json | audit-security baseline.json result.json');
  assert.equal(args.length, counts[mode], 'Wrong argument count');
  if (mode === 'restore') assert.equal(args[3], '--trusted-archive', 'Explicit trusted-archive acknowledgment is required');
  const outputPath = ['manifest', 'security-manifest'].includes(mode) ? args[0] : mode === 'restore' ? args[2] : args[1];
  assert(!existsSync(outputPath), 'Output already exists; choose a new private evidence file');
  localGuard();
  if (mode === 'manifest') {
    privateJson(args[0], manifest());
    console.log('PASS: private content, sequence and financial integrity baseline written. Keep the source quiescent until dumped.');
  } else if (mode === 'security-manifest') {
    privateJson(args[0], securityManifest());
    console.log('Security baseline captured, NOT approved. Review independently and keep private.');
  } else if (mode === 'audit-security') {
    const expected = JSON.parse(readFileSync(args[0], 'utf8'));
    assert.equal(expected.format, 1, 'Unsupported security baseline format');
    assert.equal(expected.scope, 'local-catalog-security-baseline-public-auth-storage', 'Wrong security baseline scope');
    const actual = securityManifest();
    assert.deepEqual(Object.keys(expected).sort(), Object.keys(actual).sort(), 'Missing/unexpected security baseline sections');
    const differences = Object.keys(actual).filter((key) => !isDeepStrictEqual(actual[key], expected[key])).sort();
    privateJson(args[1], { result: differences.length ? 'FAIL_SECURITY_BASELINE_MISMATCH' : 'PASS_LOCAL_SECURITY_BASELINE_MATCH_ONLY',
      recorded_at: new Date().toISOString(), database: process.env.PGDATABASE, differing_sections: differences,
      baseline_sha256: createHash('sha256').update(readFileSync(args[0])).digest('hex'),
      exclusions: ['baseline safety/approval', 'behavioral authorization tests', 'storage bytes', 'secrets', 'production recovery approval'] });
    if (differences.length) {
      console.error(`SECURITY AUDIT FAILED: baseline differs in ${differences.join(', ')}. No permissions were changed.`);
      process.exitCode = 1;
    } else console.log('PASS: local security catalog/effective privileges match the supplied baseline. This does NOT approve the baseline or authorize production.');
  } else if (mode === 'verify') {
    const expected = loadContentManifest(args[0]);
    const actual = manifest();
    verifyContent(expected, actual);
    privateJson(args[1], contentResult(actual));
    console.log('PASS: local content, sequences and financial integrity match. Security audit is separate.');
  } else {
    const [archive, expectedFile, evidenceFile] = args;
    assert(statSync(archive).isFile(), 'Archive must be a file');
    const expected = loadContentManifest(expectedFile);
    assert.equal(sql("select count(*) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname in ('public','auth','storage') and c.relkind in ('r','p','m','v','f','S')"), '0',
      'Refusing a nonempty application/auth/storage target; create a fresh disposable database');
    run('pg_restore', ['--list', archive]); // Readability is only a preliminary check.
    const started = Date.now();
    run('pg_restore', ['--dbname', process.env.PGDATABASE, '--single-transaction', '--exit-on-error', '--no-owner', archive]);
    verifyCriticalRestoredPrivileges();
    const actual = manifest();
    verifyContent(expected, actual);
    privateJson(evidenceFile, { ...contentResult(actual), elapsed_seconds: (Date.now() - started) / 1000,
      archive_sha256: createHash('sha256').update(readFileSync(archive)).digest('hex') });
    console.log('PASS: atomic restore, content, sequences and financial integrity verified. Security audit is separate; NOT production approval.');
  }
} catch (error) {
  // No success evidence is created on a failed check. A failed post-restore
  // comparison leaves a disposable target for diagnosis; never auto-drop it.
  console.error(`RESTORE CHECK FAILED: ${error.message}`);
  process.exitCode = 1;
}
