# Manual-journal concurrency and withdrawal — local evidence

Review date: 5 December 2026. Scope: local non-MFA work only; no live reads/writes in this pass, deployment, push, commit or professional acceptance. The scratch server's clock reports 7 December; synthetic timestamps are not a signed acceptance date.

## Result

The existing `fin_decide_manual_journal` implementation in migration `20261124012000` already locks the journal **before** checking its status, round, chain and prior signatures. No approval-race vulnerability was reproduced and no change to that decision function is proposed. A real multi-session regression now supplies the previously missing local concurrency evidence for AE5. The UI/UAT evidence requirement and production gate remain open.

The expanded pass did reproduce a separate availability defect: `fin_withdraw_manual_journal` explicitly authorizes the maker but then assigned that maker to `decided_by`. The independent table CHECK prohibits `decided_by = requested_by`, so withdrawing one's own unposted journal failed with SQLSTATE **23514** (`fin_manual_journals_check`). This is not duplicate posting or a maker-checker bypass; the CHECK was correctly refusing the write. Before-fix evidence is retained privately in `/home/user/manual-journal-evidence/withdraw-before-fix.log`.

## Narrow forward fix

`supabase/migrations/20261205190000_manual_journal_withdrawal_audit.sql` replaces only the withdrawal RPC, preserving its signature, tenant scope, row lock, maker-or-company-admin authorization, terminal-state exclusions and reason requirement.

- Withdrawal changes status/reason, not checker identity/time. Existing decision fields are left unchanged, not cleared or fabricated.
- A separate `fin.manual_journal.withdrawn` event records the authenticated actor, trimmed reason and before/after snapshots atomically.
- No table CHECK, approval round, role, RLS policy, MFA setting or posting privilege is relaxed. No generated-type change is required: the RPC signature and table shape are unchanged.
- The migration was applied and reapplied only to `manual_approval_journal_test`, a disposable clone of the local migrated/seeded `hardening` database. It has not been applied to a linked Supabase project.

## Real PostgreSQL regression

`scripts/test-manual-journal-concurrency.mjs`: **13 scenarios passed** on native PostgreSQL 17.6 with Node 22. It reuses the setup prefix of `test_fin_manual_journal_chain.sql` up to an explicit fixture marker. It creates separate synthetic tenants and uses real create/submit/decide/reopen/withdraw RPCs under `authenticated` with distinct JWT subjects. Assertions use the owner connection only for observation and a transactionally rolled-back failure-injection trigger.

| # | Scenario / observed invariant |
|---|---|
| 1 | Competing single-checker approvals: one signature, ledger entry and posting event. |
| 2 | Same-user simultaneous retry: stale retry refused; no second posting. |
| 3 | Same user at two chain levels: blocked retry refused as DISTINCT; other people must finish. |
| 4 | Distinct people: serialized signatures occupy levels 1 and 2; no ledger until level 3. |
| 5 | Competing final approvers: one final signature and posting. |
| 6 | Rejection wins: blocked approval refused; no ledger. |
| 7 | Approval wins: stale rejection cannot overwrite posted state. |
| 8 | First approver rolls back: no residual signature/ledger/event; waiting checker succeeds once. |
| 9 | Maker withdrawal wins: stale approval refused; one withdrawal event identifies maker, no checker decision. |
| 10 | Approval wins: stale withdrawal cannot overwrite posting. |
| 11 | Concurrent reopen: one round increment/event; rejected history preserved; every new-round signature still required. |
| 12 | Injected late posting failure: signature, ledger, status and event roll back; clean retry succeeds. |
| 13 | REPEATABLE READ competitor: SQLSTATE 40001 rather than duplicate posting. |

The 12 two-session races do not rely on simultaneous launch or a sleep as proof. The first RPC finishes but its transaction is held open using a psql output barrier. The observer then requires that the second backend's `pg_blocking_pids` includes the **actual first backend PID**, before releasing the first transaction to COMMIT or ROLLBACK. Bounded polling observes this condition; it does not infer it from elapsed time. Statement, idle-transaction and barrier timeouts prevent indefinite hangs. The failure-injection case is a separate single-transaction atomicity check.

Posted-state checks require exactly one ledger entry, two lines, balanced base totals, a journal-entry link, the expected current-round signature count and one posting event. Nonposted checks require no ledger/link/post event. REPEATABLE READ callers must retry an aborted transaction; no automatic client retry behavior is claimed. Distinct authorized people can legitimately consume successive levels when their requests serialize; this test does not claim the API binds a decision to a caller-supplied expected level/round (its signature has neither argument).

## Additional regression and safety

- **Full local SQL regression: 170 files passed, 0 failed**, after applying/reapplying the forward migration to the disposable clone. This includes the four manual-journal SQL files. The chain file now additionally proves draft, submitted and partially approved withdrawal, maker/admin authorization, refusal of another finance user, short-reason rejection, cross-tenant denial, anonymous EXECUTE denial, single audit event with actor/reason/before/after, preservation of prior signatures, no ledger, stale-decision refusal, and an unchanged table-level self-approval CHECK.
- `scripts/test-manual-journal-concurrency.test.mjs`: **9 preconnection refusal tests passed**, with psql absent from PATH: ordinary database, database URL, remote host, socket/remote fallback, multiple hosts, host-address override, service, service file and PGOPTIONS.
- The runner requires a local `*_journal_test` database, checks the connected database/server before writing, and leaves synthetic fixtures only in that disposable database. It does not drop a database. Use a dedicated clone, never an operational database.
- CI now creates a dedicated `manual_approval_journal_test` clone and runs this regression; no hosted/remote CI outcome is asserted.

## Reproduce locally

With local PostgreSQL environment variables already pointing to the intended migrated/seeded scratch server:

```sh
# Use a dedicated disposable clone; do not point any command at production.
createdb -T <idle_local_migrated_source> manual_approval_journal_test
PGDATABASE=manual_approval_journal_test psql -X -v ON_ERROR_STOP=1 \
  -f supabase/migrations/20261205190000_manual_journal_withdrawal_audit.sql
node --test scripts/test-manual-journal-concurrency.test.mjs
PGDATABASE=manual_approval_journal_test node scripts/test-manual-journal-concurrency.mjs
# Review and explicitly drop only this disposable clone afterwards.
```

Private local logs: `/home/user/manual-journal-evidence/`. No synthetic fixture/customer data is required in the deliverable bundle.

## Limits / gates unchanged

Native PostgreSQL uses the existing repository prelude stand-ins and seed, not hosted Supabase; pg_cron/pg_stat_statements extension setup was omitted in that original local harness. This is not proof of a clean hosted shadow replay, frontend behavior, expected-level stale-request protection, full application E2E, professional accounting acceptance, or production readiness. UI queue/error presentation and independent UAT, real off-site recovery and reviewed restored permissions remain separate open work. Owner-decided accounting requirements are not reopened. No MFA behavior changed.
