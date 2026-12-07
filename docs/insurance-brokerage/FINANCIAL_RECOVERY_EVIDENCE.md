# Financial controls and recovery — local engineering evidence

> **Subsequent tool-only follow-up:** [Recovery-state verification](RECOVERY_STATE_VERIFICATION.md)
> adds sequence checks and a separate read-only permissions baseline audit. The
> exclusions/results below describe the earlier drill, not the new tool's complete
> coverage. Content can pass while security fails; E6 remains open.


**Scope:** next non-MFA hardening pass on `fix/non-mfa-security-hardening`, base `77af668`. No commits, pushes, deployments or live database changes. No new accounting-policy, legal, UAT or production approval is asserted.

Review-session date is 5 December 2026 in the user context. Raw sandbox evidence timestamps use its own clock (7 December); do not use those host timestamps as a signed approval date or a production recovery-time measurement.

Owner-confirmed business requirements remain settled inputs. Professional review, independent UAT and operational proof are separate gates, not requests to reopen those requirements.

## 1. Reproduced and fixed: shared client-money position race

### What failed before the fix

The existing transfer concurrency runner had never completed on the current schema: it fabricated an active policy without required bind fields, and an earned commission without the current funding workflow. Executing it exposed a fixture failure, not proof that transfers were safe.

The replacement fixture reuses the SQL suite's real create/approve/bind/collect/remit path. It creates two **different policies**, each with earned and funded commission of UGX 100,000. The fixture then establishes UGX 200,000 in the client-money bank, of which UGX 100,000 is reserved by a separate supplier obligation: only UGX 100,000 is free. The reserved obligation is a controlled synthetic subledger fixture, not a new production posting rule.

Before `20261205180000_serialize_shared_commission_position.sql`, both real sessions succeeded. The first held its transaction open after transfer; the second read the old free position because it locked a different policy. It could wait later on document-number/journal work and still post against the stale position. A policy lock cannot serialize a tenant-wide position shared by different policies or banks.

This is **not** the previously withdrawn claim about duplicate selection of the same commission entry. That history stays intact. This reproduced defect uses disjoint entries on distinct policies and a common financial position.

### Local correction

The forward migration preserves the existing transfer function's authorization, explicit ACLs, policy/entry lock ordering, duplicate-entry checks, shortage checks, posting rules and correction paths. Before taking those existing locks or reading balances, it takes a transaction-scoped advisory lock keyed to the tenant. All commission transfers for one tenant serialize, conservatively across currencies and banks; different tenants use different lock keys. A rollback releases the lock automatically.

The function now refuses isolation levels other than READ COMMITTED (`INS_TRANSFER_ISOLATION`), because a repeatable-read snapshot would not refresh after waiting. Normal Supabase/PostgreSQL READ COMMITTED calls keep the existing financial behavior. The isolation restriction and tenant-wide contention are explicit compatibility considerations for review, not silently approved policy changes.

This fixes competition **between commission transfers through this function**. It is not a claim that every other client-money writer participates in the advisory lock or that all possible cross-workflow races have been proved safe.

### Executed regression scenarios

`node scripts/test-ins-commission-transfer-concurrency.ts` on a local migrated `*_transfer_test` database:

1. A funded single transfer succeeds.
2. Two different policies compete for one free UGX 100,000. After the fix one transfer posts, the other is refused with `INS_TRANSFER_POSITION`, one entry remains earned, and free money is not negative. Before the fix both posted and the assertion failed.
3. After refilling the free position, the remaining entry transfers successfully; the protection does not simply block every action.
4. A repeatable-read transfer is refused without a transfer row.

The runner is now included in the existing CI concurrency job using a dedicated cloned local database. CI wiring is not evidence that remote CI has run.

The four existing SQL-prefix-based concurrency scripts also now set psql's working directory to the SQL-test directory. Their SQL is supplied on stdin, so the new session-helper `\\ir support/...` would otherwise resolve relative to the repository root and fail. This is test-harness compatibility, not an application permission change.

## 2. Executed financial-control evidence

All **170 top-level SQL files passed** after the new migration on the native PostgreSQL 17.6 harness. This covers the files below, but a passing file proves only its assertions—not every possible combination or UI workflow.

| Requirement / gate | Automated evidence exercised | What is still not established |
|---|---|---|
| Pre-bind advances, E15 | `test_ins_client_advances.sql`: advance liability without premature AR, visibility/refund and release against a bound receivable; `test_fin_open_item_dispositions.sql` | Complete UI journey, independent bank/subledger tie-out and business sign-off |
| Insurer agreement recognition, E16 | `test_ins_insurer_commission_terms.sql`, `test_ins_commission_recognition_mode.sql`, `test_ins_commission_on_premium_collection.sql`, `test_ins_commission_pro_rata.sql`: configured modes, fail-closed bind, precedence and snapshots under the scenarios asserted | Full agreement-by-agreement settlement/recognition matrix, mixed co-insurer modes, retroactive changes and every reversal combination |
| Gross/default and approved net exception, E17 | `test_ins_settlement_basis.sql`, settings/legal-review tests | Real agreement evidence, applicable professional approval and effective-date review; no legal conclusion inferred from code |
| Co-insurer cash and cancellation, E18 | `test_ins_coinsurance_charges.sql`, cancellation files; six co-insurer races | Mixed recognition/settlement modes per share and complete per-share FX/cancellation matrix |
| Claims and recoveries, E19 | `test_ins_claim_payments.sql`, `test_ins_claim_recoveries.sql`, `test_ins_claim_beneficiaries.sql`: separate recovery receivable/allocations, no commission contamination, held shares and instalments as asserted | Every claimant/third-party dispute, recovery write-off, overpayment and UI case |
| Client-money review / shortage, E20–E21 | `test_client_money_controls.sql`: position, missed-reconciliation escalation and independently released shortage block | Deployed schedule/alerts actually running, daily independent preparer/reviewer evidence, operational detection/release drill |
| Period reopening, E22 | `test_fin_period_controls.sql`: reason, different-user reopen, audit and posting block/unblock | Independent re-close, revised reports and a complete business-user exercise |
| Thresholds/manual journals, E23–E24 | `test_fin_manual_journals.sql`, `test_fin_manual_journal_chain.sql`, currency/resubmit variants: configured approval chains, no self-signing, control references, immutable postings | Cross-transaction anti-splitting coverage, all transaction-type/currency routes, complete UI and difference-report review |
| Reports and migration, E25–E26 | `test_fin_as_at_reporting.sql`, insurance report batches, import/opening files and finance end-to-end trace | Export/print layout and complete migration reconciliation by an independent reviewer; imported source evidence not supplied |

The existing real two-session scripts also all passed after the fix:

| Script | Scenarios |
|---|---:|
| `test-ins-policy-cash-concurrency.ts` | 5 races |
| `test-ins-cancellation-concurrency.ts` | 8 races |
| `test-ins-cancellation-cash-concurrency.ts` | 13 races |
| `test-ins-coinsurance-concurrency.ts` | 6 races |
| `test-ins-commission-transfer-concurrency.ts` | 4 checks, including the cross-policy race and isolation denial |

No acceptance-plan gate is newly marked Passed by these local checks. Historical recorded CI passes are left unchanged. No accountant/legal signature or owner policy decision is manufactured.

## 3. Recovery mechanics: a limited but real local drill

New tool: `scripts/verify-local-restore.mjs`.

- Restricted to explicitly named local `*_restore_test` databases; refuses remote/multiple hosts, service/host-address/PGOPTIONS overrides, nonempty targets, and unacknowledged archive provenance.
- Uses `pg_restore --single-transaction --exit-on-error` without error suppression, trigger disabling or automatic destructive cleanup.
- Compares per-table row counts **and content fingerprints**, and checks posted-journal base balance, cross-tenant journal lines, orphan app users and invalid indexes.
- Keeps evidence private (new mode-0600 files, no overwrite) and emits no success record on a failed comparison. SQL archives must still be trusted: a restore executes SQL.
- Requires a quiescent synthetic source between manifest creation and external pg_dump; it does not export a snapshot for a changing live source. Ordered table hashing is intended for bounded local drills, not arbitrary production-size datasets.

### Measured result

A full custom archive of public/auth/storage from local financial fixtures was restored into a new, isolated native PostgreSQL 17.6 database after installing the required extensions. Every restore error was fatal; the initial `public already exists` prerequisite mismatch was corrected by preparing a new empty schema target, not ignored.

| Check | Result |
|---|---|
| Tables compared | **253** |
| Rows compared | **5,850** |
| Posted journals checked | **246** |
| Per-table content/count differences | **0** |
| Unbalanced posted journals (base currency) | **0** |
| Cross-tenant journal lines | **0** |
| Orphan app-user identities | **0** |
| Invalid indexes | **0** |
| Restore + verification time | About **8.3 seconds**, local mechanics only |

Negative checks were executed, not just described:

- **Truncated archive:** nonzero result, zero restored application/auth/storage tables after rollback, no success evidence.
- **Incorrect source manifest:** nonzero result, no success evidence; disposable database left for diagnosis.
- **Nine no-database safety tests:** all passed; guarded invocations have no PostgreSQL binaries on PATH, proving they are refused before a connection can be attempted.

### E6 remains open

This archive contains **synthetic local test data**, not a retrieved/decrypted off-site production backup. The drill does not verify owners/ACL recovery, sequence state, actual object-storage bytes, platform settings/secrets, login/email, backup-key availability, bucket retention, an approved RPO/RTO or a staging business workflow. The backup format excludes owners and ACLs; a restored schema must not be exposed to users until effective permissions are separately rebuilt and tested.

The operations runbook now makes those limits explicit, removes the instruction to ignore restore errors and the assumption that a nightly schedule guarantees at most one day's loss, and gives a controlled recovery plan. A local timing is not an end-to-end RTO or release approval.

## 4. Independent UAT: execution sheet, not a new requirements discussion

Use a disposable staging tenant with separate maker, checker, finance reviewer and unauthorized-user identities. A business user other than the builder must execute the UI. Record actual document IDs, screenshots/exports and journal/subledger IDs in a private evidence store; use only redacted references in this public repository.

| Walk-through | Required observations / evidence |
|---|---|
| Advance → bind → allocate → refund remainder | Bank movement occurs once, advance liability clears only by approved allocation/refund, AR is not duplicated, over-refund denied; attach ledger and client statement tie-out |
| Agreement modes + gross/default | Use already agreed configuration; check agreement/effective-date evidence, fail-closed unconfigured insurer and immutable bound snapshot; exercise the supported mode/settlement matrix without inventing tax/legal approvals |
| Shared-position commission transfer | Two authorized users select different policies; one remaining free balance cannot fund both. Remaining earned entitlement stays visible; a legitimately refilled position permits later transfer. No journal edits to repair results |
| Cancellation / reversal | Actual collected/remitted/earned state feeds review; stale approval is refused; return premium, clawback and retained amounts tie to policy, insurer and GL; capture any required authorized correction path |
| Claim receipt / held beneficiary / recovery | Receipt and payout cannot exceed supported balances, held share remains protected, recovery is separate and does not alter commission; attach claim/subledger/bank tie-out |
| Daily client-money reconciliation | One preparer, independent reviewer, unmatched ageing and escalation evidence; confirm real scheduler/alert delivery; shortage restrictions persist until authorized independent release |
| Period reopen and manual correction | Same-person reopen/signature denied, reason/audit present, staged approvals complete before posting; re-close and compare revised reports and control/subledger difference output |
| Reports / export / cut-over | Screen, Excel/PDF and as-at GL/subledger totals match; document rounding/currency; reconcile opening source book and explain every material difference |
| Actual recovery exercise | Retrieve/decrypt approved off-site backup; restore data + ACLs/roles + sequences + storage bytes/config; demonstrate login and a business workflow; independent reviewer records real recovery point and end-to-end time |

For each execution record: scenario ID, code revision, environment, approved configuration reference, maker/checker/reviewer, steps, expected and actual results, private evidence links, unresolved defects and dated acceptance. A script pass cannot fill those human fields.

## 5. Evidence locations and verification limits

Raw local evidence: `/home/user/financial-recovery-evidence/` (not committed, no production records):

- `commission-transfer-before-fix.log` — both transfers succeeded against one free position.
- `*-concurrency-final.log` — final race/check results.
- `sql-summary.txt`, `sql-final.log` — 170-file clean SQL run.
- `restore-result-final.json`, `restore-final.log` — positive synthetic content drill.
- `corrupt-restore.log`, `mismatch-restore.log`, `restore-guard-tests.log` — negative checks.

The database uses the repository prelude's Supabase-shaped stand-ins, full application migration chain and seed fixtures; pg_cron/pg_stat_statements extension creation is omitted. This is not a hosted Supabase stack. Full frontend build, full coverage/Playwright and remote CI remain unverified here. The prior hardening report records earlier logic/Edge/API checks; those are not silently relabeled as new checks of this pass.

Before any deployment: independent review of the new transfer lock/isolation compatibility, full Supabase/CI run, recovery release gates, staging UAT and explicit deployment authorization. Apply the forward database migrations through the normal process; no live action was taken by this review.
