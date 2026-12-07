#!/usr/bin/env node
// LOCAL DISPOSABLE DRILL ONLY, not a production restore tool. Archives execute SQL.
// PGDATABASE=source_restore_test node scripts/verify-local-restore.mjs manifest manifest.json
// PGDATABASE=target_restore_test node scripts/verify-local-restore.mjs restore backup.dump manifest.json evidence.json --trusted-archive
// Source must be quiescent between manifest and dump. Prepare platform/extension
// prerequisites in the empty target first. Schema/data are restored atomically;
// missing prerequisites, corrupt archives and mismatched content are fatal.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, statSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';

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
  assert(['', 'localhost', '127.0.0.1', '::1'].includes(host) || host.startsWith('/'), 'Only a local PostgreSQL host/socket is allowed');
  assert(/^[a-z0-9_]+_restore_test$/.test(process.env.PGDATABASE ?? ''), 'Use an explicit disposable *_restore_test database');
  assert.equal(sql('select current_database()'), process.env.PGDATABASE, 'Wrong target database');
  assert.equal(sql("select inet_server_addr() is null or inet_server_addr() <<= inet '127.0.0.0/8' or inet_server_addr() = inet '::1'"), 't', 'Server is not local');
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
  return { format: 1, scope: 'quiescent-local-data-and-financial-integrity-only', tables, invariants };
}
function quote(s) { return "'" + s.replaceAll("'", "''") + "'"; }
function privateJson(path, data) {
  // Do not overwrite an existing artifact or accidentally follow a symlink.
  writeFileSync(path, JSON.stringify(data, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
}
try {
  const [mode, ...args] = process.argv.slice(2);
  assert(mode === 'manifest' || mode === 'restore', 'Usage: manifest manifest.json | restore backup.dump manifest.json evidence.json --trusted-archive');
  assert.equal(args.length, mode === 'manifest' ? 1 : 4, 'Wrong argument count');
  if (mode === 'restore') assert.equal(args[3], '--trusted-archive', 'Explicit trusted-archive acknowledgment is required');
  const outputPath = mode === 'manifest' ? args[0] : args[2];
  assert(!existsSync(outputPath), 'Output already exists; choose a new private evidence file');
  localGuard();
  if (mode === 'manifest') {
    privateJson(args[0], manifest());
    console.log('PASS: private data-content manifest and financial integrity checks written. Keep the source quiescent until dumped.');
  } else {
    const [archive, expectedFile, evidenceFile] = args;
    assert(statSync(archive).isFile(), 'Archive must be a file');
    assert.equal(sql("select count(*) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname in ('public','auth','storage') and c.relkind in ('r','p','m','v','f','S')"), '0',
      'Refusing a nonempty application/auth/storage target; create a fresh disposable database');
    const expected = JSON.parse(readFileSync(expectedFile, 'utf8'));
    assert.equal(expected.format, 1, 'Unsupported manifest format');
    run('pg_restore', ['--list', archive]); // Readability is only a preliminary check.
    const started = Date.now();
    run('pg_restore', ['--dbname', process.env.PGDATABASE, '--single-transaction', '--exit-on-error', '--no-owner', '--no-privileges', archive]);
    const actual = manifest();
    assert.deepEqual(actual, expected, 'Restored content/invariants differ from the source manifest');
    privateJson(evidenceFile, {
      result: 'PASS_LOCAL_CONTENT_DRILL_ONLY', database: process.env.PGDATABASE,
      recorded_at: new Date().toISOString(), elapsed_seconds: (Date.now() - started) / 1000,
      archive_sha256: createHash('sha256').update(readFileSync(archive)).digest('hex'),
      table_count: actual.tables.length, total_rows: actual.tables.reduce((n, t) => n + Number(t.rows), 0),
      invariants: actual.invariants,
      exclusions: ['ACL/owner restoration', 'sequence state verification', 'storage object bytes', 'project settings and secrets', 'email/login', 'encrypted off-site backup retrieval/decryption', 'production RPO/RTO', 'professional sign-off and UAT'],
    });
    console.log('PASS: atomic restore, all table contents and financial integrity verified. NOT a production recovery approval.');
  }
} catch (error) {
  // No success evidence is created on a failed check. A failed post-restore
  // comparison leaves a disposable target for diagnosis; never auto-drop it.
  console.error(`RESTORE CHECK FAILED: ${error.message}`);
  process.exitCode = 1;
}
