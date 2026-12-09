#!/usr/bin/env node
// Real PostgreSQL 17+ sessions, Node 22+. LOCAL migrated *_journal_test only.
// Commits isolated synthetic fixtures; drop the DISPOSABLE database afterwards.
// Never points at a linked project. No application policies/definitions changed.
import assert from 'node:assert/strict';
import { assertLocalPostgresAddress } from './local-postgres-address.mjs';
import { spawn, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';

const database = process.env.PGDATABASE ?? '';
const host = process.env.PGHOST ?? '';
assert(/^[a-z0-9_]+_journal_test$/.test(database), 'Use an explicit disposable *_journal_test database');
assert(!process.env.PGSERVICE && !process.env.PGSERVICEFILE && !process.env.PGHOSTADDR && !process.env.PGOPTIONS, 'Connection overrides are forbidden');
assert(['', 'localhost', '127.0.0.1', '::1'].includes(host) || (host.startsWith('/') && !host.includes(',')), 'Only local PostgreSQL is allowed');
const args = ['-XqAt', '-v', 'ON_ERROR_STOP=1', '-v', 'VERBOSITY=verbose'];
const quote = (s) => "'" + s.replaceAll("'", "''") + "'";
const tag = randomUUID().replaceAll('-', '').slice(0, 10);
function rawSql(text) {
  return spawnSync('psql', args, {
    cwd: new URL('../supabase/tests/', import.meta.url), input: text,
    encoding: 'utf8', timeout: 30000, maxBuffer: 4 * 1024 * 1024,
  });
}
function sql(text) {
  const r = rawSql(text);
  assert.equal(r.status, 0, r.stderr || r.error?.message);
  return r.stdout.trim();
}
assert.equal(sql('select current_database()'), database, 'Wrong database');
assertLocalPostgresAddress(sql("select coalesce(host(inet_server_addr()), '')"));
const marker = '-- MANUAL_JOURNAL_CONCURRENCY_FIXTURE_READY';
const source = readFileSync(new URL('../supabase/tests/test_fin_manual_journal_chain.sql', import.meta.url), 'utf8');
assert.equal(source.split(marker).length, 2, 'SQL fixture marker missing or duplicated');
let serial = 0, passed = 0;
function fixture(levels = 0) {
  const label = `race-${tag}-${++serial}`;
  const result = sql(source.split(marker)[0] + `
    do $$ declare j uuid;
    begin
      for i in 1..${levels} loop perform pg_temp.add_stage(i,'finance',0); end loop;
      j := pg_temp.new_journal(100000,${quote(label)});
      perform pg_temp.submit(j);
      perform set_config('journal_race.context',json_build_object(
        'journal',j,'tenant',pg_temp.id('tenant'),'maker',pg_temp.id('maker'),
        'one',pg_temp.id('fin1'),'two',pg_temp.id('fin2'),'three',pg_temp.id('finmaker'))::text,true);
    end $$;
    select current_setting('journal_race.context'); commit;
  `);
  return JSON.parse(result.split('\n').find((line) => line.startsWith('{')));
}
const asUser = (id) => `set local request.jwt.claims=${quote(JSON.stringify({ sub: id, role: 'authenticated' }))}; set local role authenticated;`;
const decide = (c, user, decision = 'approve') => `${asUser(user)} select public.fin_decide_manual_journal('${c.journal}',${quote(decision)},'Checked synthetic evidence');`;
const withdraw = (c) => `${asUser(c.maker)} select public.fin_withdraw_manual_journal('${c.journal}','Synthetic withdrawal reason');`;
const reopen = (c) => `${asUser(c.maker)} select public.fin_reopen_manual_journal('${c.journal}','Correct synthetic evidence');`;
const submit = (c) => `${asUser(c.maker)} select public.fin_submit_manual_journal('${c.journal}');`;
const exec = (statement) => sql(`begin; ${statement} commit;`);
function state(c) {
  return JSON.parse(sql(`select json_build_object(
    'status',j.status,'round',j.approval_round,'entry_id',j.journal_entry_id,
    'approvals',(select coalesce(json_agg(json_build_object('round',a.round,'level',a.level,'user',a.approver_id,'decision',a.decision) order by a.round,a.level,a.approver_id),'[]'::json) from public.fin_manual_journal_approvals a where a.journal_id=j.id),
    'ledger_entries',(select count(*) from public.journal_entries e where e.source_id=j.id and e.source_type='manual'),
    'ledger_lines',(select count(*) from public.journal_entry_lines l join public.journal_entries e on e.id=l.journal_entry_id where e.source_id=j.id and e.source_type='manual'),
    'net_base',(select coalesce(sum(l.base_debit-l.base_credit),0) from public.journal_entry_lines l join public.journal_entries e on e.id=l.journal_entry_id where e.source_id=j.id and e.source_type='manual'),
    'posted_events',(select count(*) from public.platform_audit_events e where e.target_id=j.id::text and e.action='fin.manual_journal.posted_after_chain'),
    'withdraw_events',(select count(*) from public.platform_audit_events e where e.target_id=j.id::text and e.action='fin.manual_journal.withdrawn'),
    'withdraw_actor',(select e.actor_id from public.platform_audit_events e where e.target_id=j.id::text and e.action='fin.manual_journal.withdrawn' limit 1),
    'decided_by',j.decided_by,'decided_at',j.decided_at,
    'reopen_events',(select count(*) from public.platform_audit_events e where e.target_id=j.id::text and e.action='fin.manual_journal.reopened')
  ) from public.fin_manual_journals j where j.id='${c.journal}';`));
}
function posted(c, signatures) {
  const s = state(c);
  assert.equal(s.status, 'posted'); assert(s.entry_id);
  assert.equal(s.ledger_entries, 1); assert.equal(s.ledger_lines, 2); assert.equal(Number(s.net_base), 0);
  assert.equal(s.posted_events, 1);
  assert.equal(s.approvals.filter((a) => a.round === s.round && a.decision === 'approved').length, signatures);
  return s;
}
function unposted(c, status, approvals) {
  const s = state(c);
  assert.equal(s.status, status); assert.equal(s.entry_id, null);
  assert.equal(s.ledger_entries, 0); assert.equal(s.ledger_lines, 0); assert.equal(s.posted_events, 0);
  assert.equal(s.approvals.length, approvals);
  return s;
}
const active = new Set();
function session(statement, { hold = false, isolation = 'read committed' } = {}) {
  assert(['read committed', 'repeatable read'].includes(isolation));
  const app = `mj_${tag}_${++serial}`;
  const child = spawn('psql', args, { env: { ...process.env, PGAPPNAME: app }, stdio: ['pipe', 'pipe', 'pipe'] });
  active.add(child);
  let out = '', err = '', resolveReady, rejectReady, exited = false;
  const ready = new Promise((resolve, reject) => { resolveReady = resolve; rejectReady = reject; });
  ready.catch(() => undefined);
  const timeout = setTimeout(() => { rejectReady(new Error(`Session barrier timed out: ${err}`)); child.kill('SIGTERM'); }, 20000);
  timeout.unref();
  const result = new Promise((resolve) => {
    child.on('error', (error) => { err += error.message; rejectReady(error); });
    child.on('close', (code) => {
      clearTimeout(timeout); exited = true; active.delete(child);
      rejectReady(new Error(err || 'Session closed before barrier'));
      resolve({ code, out, err });
    });
  });
  child.stdout.on('data', (b) => {
    out += b;
    if (out.split('\n').includes('MANUAL_JOURNAL_READY')) { clearTimeout(timeout); resolveReady(); }
  });
  child.stderr.on('data', (b) => { err += b; });
  child.stdin.on('error', () => undefined);
  child.stdin.write(`begin isolation level ${isolation}; set local statement_timeout='20s'; set local idle_in_transaction_session_timeout='25s'; select 'PID:'||pg_backend_pid(); ${statement}\n`);
  if (hold) child.stdin.write('\\echo MANUAL_JOURNAL_READY\n'); else child.stdin.end('commit;\n');
  return { child, ready, result, app, get exited() { return exited; }, get pid() { return Number(out.match(/PID:(\d+)/)?.[1]); } };
}
async function actuallyBlocked(first, second) {
  const until = Date.now() + 10000;
  while (Date.now() < until) {
    if (second.exited) throw new Error(`Competing session exited instead of blocking: ${(await second.result).err}`);
    if (first.pid && sql(`select exists(select 1 from pg_stat_activity where application_name=${quote(second.app)} and ${first.pid}=any(pg_blocking_pids(pid)))`) === 't') return;
    await delay(20);
  }
  throw new Error('Competing session did not block on the winning backend');
}
async function race(firstSql, secondSql, { rollback = false, secondIsolation = 'read committed' } = {}) {
  const first = session(firstSql, { hold: true });
  let second;
  try {
    await first.ready;
    second = session(secondSql, { isolation: secondIsolation });
    await actuallyBlocked(first, second);
    first.child.stdin.end(rollback ? 'rollback;\n' : 'commit;\n');
    const [a, b] = await Promise.all([first.result, second.result]);
    assert.equal(a.code, 0, a.err);
    return b;
  } finally {
    for (const s of [first, second]) if (s && !s.exited) { s.child.kill('SIGTERM'); await s.result; }
  }
}
function denied(result, code) { assert.notEqual(result.code, 0, 'Competing action unexpectedly succeeded'); assert.match(result.err, new RegExp(code)); }
function pass(label) { passed++; console.log(`PASS ${passed}: ${label}`); }
try {
  {
    const c = fixture();
    denied(await race(decide(c,c.one),decide(c,c.two)), 'FIN_MANUAL_JOURNAL_STATE');
    posted(c,1); pass('single-level competing approvers create one signature, one balanced posting and one event');
  }
  {
    const c = fixture();
    denied(await race(decide(c,c.one),decide(c,c.one)), 'FIN_MANUAL_JOURNAL_STATE');
    posted(c,1); pass('same-user simultaneous retry cannot double-post');
  }
  {
    const c = fixture(3);
    denied(await race(decide(c,c.one),decide(c,c.one)), 'FIN_MANUAL_JOURNAL_DISTINCT');
    unposted(c,'pending_approval',1);
    exec(decide(c,c.two)); unposted(c,'pending_approval',2);
    exec(decide(c,c.three)); posted(c,3);
    pass('one person cannot use a simultaneous retry to sign a second level');
  }
  {
    const c = fixture(3);
    const b = await race(decide(c,c.one),decide(c,c.two)); assert.equal(b.code,0,b.err);
    const pending = unposted(c,'pending_approval',2);
    assert.deepEqual(pending.approvals.map((a) => a.level),[1,2]);
    assert.equal(new Set(pending.approvals.map((a) => a.user)).size,2);
    exec(decide(c,c.three)); posted(c,3);
    pass('distinct authorized users advance serially through levels, with no posting before final signature');
  }
  {
    const c = fixture(2); exec(decide(c,c.one));
    denied(await race(decide(c,c.two),decide(c,c.three)), 'FIN_MANUAL_JOURNAL_STATE');
    posted(c,2); pass('competing final approvers produce one final signature and one posting');
  }
  {
    const c = fixture();
    denied(await race(decide(c,c.one,'reject'),decide(c,c.two)), 'FIN_MANUAL_JOURNAL_STATE');
    const s = unposted(c,'rejected',1); assert.equal(s.approvals[0].decision,'rejected');
    pass('winning rejection prevents the blocked approval from posting');
  }
  {
    const c = fixture();
    denied(await race(decide(c,c.one),decide(c,c.two,'reject')), 'FIN_MANUAL_JOURNAL_STATE');
    const s = posted(c,1); assert(s.approvals.every((a) => a.decision==='approved'));
    pass('winning approval prevents a stale rejection from overwriting posted state');
  }
  {
    const c = fixture();
    const b = await race(decide(c,c.one),decide(c,c.two), { rollback:true }); assert.equal(b.code,0,b.err);
    const s = posted(c,1); assert.equal(s.approvals[0].user,c.two);
    pass('rolled-back winner leaves no signature/posting/event; blocked checker can finish once');
  }
  {
    const c = fixture();
    denied(await race(withdraw(c),decide(c,c.one)), 'FIN_MANUAL_JOURNAL_STATE');
    const s=unposted(c,'withdrawn',0); assert.equal(s.decided_by,null); assert.equal(s.decided_at,null); assert.equal(s.withdraw_events,1); assert.equal(s.withdraw_actor,c.maker); pass('winning maker withdrawal prevents stale approval');
  }
  {
    const c = fixture();
    denied(await race(decide(c,c.one),withdraw(c)), 'FIN_MANUAL_JOURNAL_STATE');
    posted(c,1); pass('winning approval cannot be overwritten by a stale withdrawal');
  }
  {
    const c = fixture(2); exec(decide(c,c.one)); exec(decide(c,c.two,'reject'));
    const history = state(c).approvals;
    denied(await race(reopen(c),reopen(c)), 'FIN_MANUAL_JOURNAL_STATE');
    let s = unposted(c,'draft',2); assert.equal(s.round,2); assert.equal(s.reopen_events,1); assert.deepEqual(s.approvals,history);
    exec(submit(c)); exec(decide(c,c.one)); unposted(c,'pending_approval',3);
    exec(decide(c,c.two)); s=posted(c,2);
    assert.equal(s.round,2); assert.deepEqual(s.approvals.filter((a) => a.round===1),history);
    pass('concurrent reopen increments round once; rejected history stays and no old signature counts');
  }
  {
    const c = fixture();
    const result = rawSql(`begin;
      create function pg_temp.fail_posted_journal() returns trigger language plpgsql as $$ begin raise exception 'JOURNAL_POSTING_FAULT'; end $$;
      create trigger journal_race_fault after update on public.fin_manual_journals
        for each row when (new.id='${c.journal}'::uuid and new.status='posted') execute function pg_temp.fail_posted_journal();
      ${decide(c,c.one)} commit;`);
    assert.notEqual(result.status,0); assert.match(result.stderr,/JOURNAL_POSTING_FAULT/);
    unposted(c,'pending_approval',0);
    assert.equal(sql("select count(*) from pg_trigger where tgname='journal_race_fault'"),'0');
    exec(decide(c,c.two)); posted(c,1);
    pass('late posting failure rolls back signature, ledger, status and event; clean retry succeeds');
  }
  {
    const c = fixture();
    denied(await race(decide(c,c.one),decide(c,c.two), { secondIsolation:'repeatable read' }), '40001');
    posted(c,1); pass('repeatable-read competitor fails serialization rather than duplicating posting');
  }
  // Draft editor uses the same parent-row lock as submission. Its optimistic
  // timestamp token is captured before either session begins, never re-read
  // inside the competitor (which would conceal lost updates).
  function editableFixture() {
    const c = fixture();
    exec(`${asUser(c.one)} select public.fin_decide_manual_journal('${c.journal}','reject','Correct synthetic figures');`);
    exec(reopen(c));
    return c;
  }
  function editDraft(c, amount = 200000) {
    const token = sql(`select updated_at from public.fin_manual_journals where id='${c.journal}'`);
    const rows = JSON.parse(sql(`select json_agg(json_build_object('gl_account_id',gl_account_id,'debit',case when debit>0 then ${amount} else 0 end,'credit',case when credit>0 then ${amount} else 0 end) order by line_no) from public.fin_manual_journal_lines where journal_id='${c.journal}'`));
    return `${asUser(c.maker)} select public.fin_update_manual_journal('${c.journal}',${quote(token)},'Correct fixture amount',current_date,'Corrected synthetic journal','RACE-EDIT',${quote(JSON.stringify(rows))}::jsonb);`;
  }
  {
    const c = editableFixture(), first = editDraft(c), second = editDraft(c,300000);
    denied(await race(first,second),'FIN_MANUAL_JOURNAL_STALE');
    assert.equal(sql(`select total_debit from public.fin_manual_journals where id='${c.journal}'`),'200000');
    unposted(c,'draft',1); pass('concurrent draft edits serialize and stale replacement cannot overwrite winning figures');
  }
  {
    const c = editableFixture(), edit = editDraft(c);
    denied(await race(submit(c),edit),'FIN_MANUAL_JOURNAL_STATE');
    unposted(c,'pending_approval',1); pass('submission wins; blocked editor cannot change submitted figures');
  }
  {
    const c = editableFixture();
    const b=await race(editDraft(c),submit(c)); assert.equal(b.code,0,b.err);
    unposted(c,'pending_approval',1);
    assert.equal(sql(`select total_debit from public.fin_manual_journals where id='${c.journal}'`),'200000');
    exec(decide(c,c.two)); posted(c,1); pass('draft edit wins; blocked submission rechecks corrected figures before approval');
  }
  {
    const c = editableFixture(), first = editDraft(c), second = editDraft(c,300000);
    const b=await race(first,second,{rollback:true});assert.equal(b.code,0,b.err);
    assert.equal(sql(`select total_debit from public.fin_manual_journals where id='${c.journal}'`),'300000');
    unposted(c,'draft',1); pass('rolled-back draft edit leaves original token valid for waiting replacement');
  }
  console.log(`ALL PASS: ${passed} real manual-journal scenarios. Fixtures committed only in ${database}; drop that disposable DB after inspection.`);
} finally {
  const remaining = [...active];
  for (const child of remaining) child.kill('SIGTERM');
}
