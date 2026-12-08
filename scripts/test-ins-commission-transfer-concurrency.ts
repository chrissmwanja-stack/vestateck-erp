/**
 * Two real connections racing each other through ins_transfer_earned_commission.
 *
 * This exists because of one specific claim, recorded in ACCOUNTANT_PACK.md §16.3 as AE1:
 * that concurrent commission transfers serialise on the policies that have earned commission,
 * so two of them cannot each read a sufficient free client-money position and together
 * overdraw the account.
 *
 * A single-session test cannot demonstrate that. It passes whether the lock is present or
 * absent, which makes it the wrong instrument for the question. This file is the right one.
 *
 * Executed locally on PostgreSQL 17.6 during the 5 December 2026 review.
 * The previous fixture failed current bind/funding constraints. The replacement
 * uses real funded policies, reproduces a cross-policy shared-position race
 * before 20261205180000, and passes after the tenant-wide transaction lock.
 * This is local harness evidence, not hosted Supabase/CI or accountant sign-off.
 *
 * Run ONLY against a disposable, migrated local database named *_transfer_test:
 *
 *   # Create a disposable local DB and replay the full migrations + prerequisites.
 *   # Or clone a quiescent, migrated local test database with createdb -T.
 *   PGDATABASE=accountant_pack_transfer_test PGUSER=postgres \
 *     node scripts/test-ins-commission-transfer-concurrency.ts
 *   dropdb accountant_pack_transfer_test
 *
 * Never point this at a hosted or production database. The guards below refuse anything that
 * is not obviously a local scratch database, on purpose.
 */
import { spawn, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const host = process.env.PGHOST ?? '';
assert(
  !process.env.PGSERVICE && !process.env.PGSERVICEFILE,
  'PGSERVICE overrides are not allowed',
);
assert(!process.env.PGHOSTADDR, 'PGHOSTADDR overrides are not allowed');
assert(
  !process.env.PGDATABASE?.includes('://'),
  'Use an explicit local database name, not a URL',
);
assert(
  /^[a-z0-9_]+_transfer_test$/.test(process.env.PGDATABASE ?? ''),
  'PGDATABASE must name a disposable *_transfer_test database',
);
assert(
  host === '' ||
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '::1' ||
    (host.startsWith('/') && !host.includes(',')),
  'Only local PostgreSQL is allowed',
);

const args = ['-XqAt', '-v', 'ON_ERROR_STOP=1'];
const sql = (statement: string): string => {
  const p = spawnSync('psql', args, {
    cwd: new URL('../supabase/tests/', import.meta.url),
    input: statement,
    encoding: 'utf8',
    timeout: 30000,
  });
  assert.equal(p.status, 0, p.stderr || p.error?.message);
  return p.stdout.trim();
};
const quote = (s: string) => `'${s.replaceAll("'", "''")}'`;
const asUser = (id: string) =>
  `set local request.jwt.claims=${quote(JSON.stringify({ sub: id, role: 'authenticated' }))}; set local role authenticated;`;

interface Context {
  tenant: string;
  manager: string;
  trust_bank: string;
  ops_bank: string;
  entry_a: string;
  entry_b: string;
  fee_purpose: string;
}

/**
 * Build the fixture and COMMIT it, so two independent connections can both see it.
 * Free client money is set to exactly 100,000 and two funded policies each earned 100,000:
 * the second transfer must therefore find nothing left. That is the whole test.
 */
// Reuse the SQL suite's real create/approve/bind/collect/remit path. Directly
// fabricating active policies and earned rows bypassed funding prerequisites.
const fixtureSource = readFileSync(new URL('../supabase/tests/test_client_money_controls.sql', import.meta.url), 'utf8');
const fixtureMarker = '-- TRANSFER_CONCURRENCY_FIXTURE_READY';
assert.equal(fixtureSource.split(fixtureMarker).length, 2, 'Transfer fixture marker missing or duplicated');
function fixture(): Context {
  const out = sql(fixtureSource.split(fixtureMarker)[0] + `
  do $$
  declare a uuid; b uuid;
  begin
    a := pg_temp.earned(100000);
    b := pg_temp.earned(100000);
    -- Both policies have genuinely earned/funded commission. The helper removes
    -- their residual bank cash; fund 200,000, with 100,000 owed to a supplier.
    -- Thus bank cash can cover both transfers, but FREE money can cover only one.
    perform pg_temp.post(jsonb_build_array(
      jsonb_build_object('gl_account_id',pg_temp.id('trust'),'debit',200000),
      jsonb_build_object('gl_account_id',pg_temp.id('eq'),'credit',200000)), 'race cash');
    insert into fin_open_items(tenant_id,party_account_id,side,control_role,source_type,source_id,
      document_no,document_date,due_date,currency,amount,fx_rate,accounting_policy_version,description)
    values(pg_temp.id('tenant'),pg_temp.id('supplier'),'payable','ap_control','race_supplier_obligation',
      gen_random_uuid(),'RACE-OWED',pg_temp.backdate(),pg_temp.backdate(),'UGX',100000,1,1,'reserved for supplier');
    perform pg_temp.assert(public.platform_ins_client_money_free(pg_temp.id('tenant'),'UGX')=100000,
      'Race fixture must have exactly 100,000 free');
    perform set_config('ctr_race.fixture',json_build_object(
      'tenant',pg_temp.id('tenant'),'manager',pg_temp.id('mgr'),
      'trust_bank',pg_temp.id('trust_bank'),'ops_bank',pg_temp.id('ops_bank'),
      'entry_a',a,'entry_b',b,'fee_purpose','commission transfer race fixture')::text,true);
  end $$;
  select current_setting('ctr_race.fixture'); commit;
  `);
  return JSON.parse(out.split('\n').find((line) => line.startsWith('{'))!) as Context;
}

const transfer = (c: Context, entry: string) =>
  `${asUser(c.manager)} select (public.ins_transfer_earned_commission(` +
  `${quote(c.trust_bank)},${quote(c.ops_bank)},public.ins_local_today(),` +
  `array[${quote(entry)}]::uuid[],'race')) .id;`;

/**
 * Session A's own transfer takes the lock and holds it until it commits, so no artificial
 * lock is needed: the competing session is blocked by the real work, which is the situation
 * being tested. (An earlier draft of this file tried to take the lock explicitly with
 * `perform ... for update` in a plain session; `perform` is plpgsql-only and does not exist
 * at the SQL prompt. It is deleted rather than worked around.)
 */
const holder = (c: Context, entry: string) =>
  `begin; set local lock_timeout='10s'; ${transfer(c, entry)} ` +
  `select 'CTR_RACE_LOCK_HELD'; select pg_sleep(1); commit;`;

interface Session {
  result: Promise<{ code: number | null; stdout: string; stderr: string }>;
  ready: Promise<void>;
}

function session(statement: string): Session {
  const p = spawn('psql', args, { stdio: ['pipe', 'pipe', 'pipe'] });
  let stdout = '';
  let stderr = '';
  const result = new Promise<{ code: number | null; stdout: string; stderr: string }>(
    (resolve, reject) => {
      p.on('error', reject);
      p.stdout.on('data', (chunk: Buffer) => {
        stdout += chunk.toString();
      });
      p.stderr.on('data', (chunk: Buffer) => {
        stderr += chunk.toString();
      });
      p.on('close', (code) => resolve({ code, stdout, stderr }));
    },
  );
  const ready = new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => {
      p.kill('SIGTERM');
      reject(new Error(`Session never acquired its lock: ${stderr}`));
    }, 15000);
    p.stdout.on('data', () => {
      if (stdout.includes('CTR_RACE_LOCK_HELD')) {
        clearTimeout(timer);
        resolve();
      }
    });
    p.on('close', () => {
      clearTimeout(timer);
      if (!stdout.includes('CTR_RACE_LOCK_HELD'))
        reject(new Error(stderr || 'Session closed before lock acquisition'));
    });
    p.on('error', (e) => {
      clearTimeout(timer);
      reject(e);
    });
  });
  ready.catch(() => undefined);
  p.stdin.end(statement);
  return { result, ready };
}

/**
 * Run `first` holding the lock, then `second` competing for it.
 * Returns both outcomes so the caller can assert on the accounting result, not just the exit
 * code: "the second one failed" is much weaker than "the second one was refused because the
 * money was gone".
 */
async function race(first: string, second: string) {
  const a = session(
    `begin; set local lock_timeout='10s'; ${first}; select 'CTR_RACE_LOCK_HELD'; select pg_sleep(1); commit;`,
  );
  await a.ready;
  const started = Date.now();
  const b = session(`begin; set local lock_timeout='10s'; ${second}; commit;`);
  const [one, two] = await Promise.all([a.result, b.result]);
  return { one, two, waited: Date.now() - started };
}

// ---------------------------------------------------------------------------
// §1 one transfer, no competition. Sanity, not evidence about the lock.
// ---------------------------------------------------------------------------
{
  const c = fixture();
  const r = sql(`begin; set local role authenticated; ${transfer(c, c.entry_a)} commit;`);
  assert.match(r, /[0-9a-f-]{36}/, `a lone transfer should succeed, got: ${r}`);
  console.log('PASS §1 a lone transfer succeeds');
}

// ---------------------------------------------------------------------------
// §2 THE TEST. Two transfers, one pot of 100,000, each asking for 100,000.
//
// The entries belong to DIFFERENT policies: policy locks alone cannot protect
// the shared position. Session A takes the tenant lock and transfers entry A.
// Session B is already waiting on that lock when it enters the function; once A commits, B reads the position A
// left behind and must be refused.
//
// Without the lock, B reads the position BEFORE A has taken anything -- 100,000, still
// enough -- and both post. The account ends 100,000 overdrawn and nothing anywhere reports a
// shortage, because each transfer was individually correct.
// ---------------------------------------------------------------------------
{
  const c = fixture();
  assert.equal(sql(`select count(distinct policy_id) from ins_commission_entries where id in (${quote(c.entry_a)},${quote(c.entry_b)})`), '2', 'Race must exercise different policies');
  const { one, two, waited } = await race(
    transfer(c, c.entry_a),
    transfer(c, c.entry_b),
  );

  // The competing session had to wait: that is the serialisation itself.
  assert.ok(
    waited >= 900,
    `the second transfer should have waited on the lock for about a second, waited ${waited}ms -- ` +
      'if it completed immediately, nothing serialised it',
  );
  assert.equal(one.code, 0, `session A should have succeeded: ${one.stderr}`);
  assert.notEqual(two.code, 0, 'the second transfer must not take the last of the client money');
  assert.match(
    two.stderr,
    /INS_TRANSFER_POSITION/,
    `expected INS_TRANSFER_POSITION, got: ${two.stderr}`,
  );

  // And the ledger agrees with the refusal: exactly one transfer posted.
  const posted = sql(
    `select count(*) from ins_commission_transfers where transfer_no is not null ` +
      `and tenant_id=${quote(c.tenant)};`,
  );
  assert.equal(posted, '1', `exactly one transfer should have posted, found ${posted}`);

  const stillEarned = sql(
    `select count(*) from ins_commission_entries where tenant_id=${quote(c.tenant)} and status='earned';`,
  );
  assert.equal(stillEarned, '1', 'the refused transfer must leave its commission entry untouched');

  const free = sql(
    `select public.platform_ins_client_money_free(${quote(c.tenant)}, 'UGX');`,
  );
  assert.ok(
    !free.startsWith('-'),
    `the client-money position must not be negative after the race, got ${free}`,
  );

  console.log(
    'PASS §2 two competing transfers cannot both take the last of the client money, ' +
      `and one entry stays earned (waited ${waited}ms)`,
  );
}

// ---------------------------------------------------------------------------
// §3 the permitted path still works afterwards: the pot refilled, the remaining entry
// transfers cleanly. A lock that refuses everything would pass §2 and fail here.
// ---------------------------------------------------------------------------
{
  const c = fixture();
  await race(
    transfer(c, c.entry_a),
    transfer(c, c.entry_b),
  );

  sql(
    `begin; select public.post_journal_entry(${quote(c.tenant)}, 'opening_balance', null,
       public.ins_local_today(), 'refill client money', jsonb_build_array(
         jsonb_build_object('gl_account_id',
           (select gl_account_id from fin_bank_accounts where id=${quote(c.trust_bank)}), 'debit', 100000),
         jsonb_build_object('gl_account_id',
           (select id from gl_accounts where tenant_id=${quote(c.tenant)} and account_code='3200'), 'credit', 100000)));
     commit;`,
  );

  const r = sql(`begin; set local role authenticated; ${transfer(c, c.entry_b)} commit;`);
  assert.match(
    r,
    /[0-9a-f-]{36}/,
    `with the pot refilled the remaining entry should transfer cleanly, got: ${r}`,
  );
  console.log('PASS §3 once the money is there, the remaining entry transfers cleanly');
}

// Unsupported snapshot isolation must fail closed instead of reusing a stale position.
{
  const c = fixture();
  const result = spawnSync('psql', args, {
    input: `begin isolation level repeatable read; ${transfer(c, c.entry_a)} commit;`, encoding: 'utf8', timeout: 15000,
  });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /INS_TRANSFER_ISOLATION/);
  assert.equal(sql(`select count(*) from ins_commission_transfers where tenant_id=${quote(c.tenant)}`), '0');
  console.log('PASS §4 repeatable-read transfers fail closed without posting');
}

console.log(
  '\nALL PASS: the transfer guard serialises competing transfers, refuses the second ' +
    'against the position the first left behind, and still lets a funded transfer through.',
);
