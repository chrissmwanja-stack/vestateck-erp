# Governed manual-journal interface — local implementation

## Scope

Implemented against main `f23d9897` after the dependency-refresh pass. This is local code and disposable-database evidence, not deployment, an accountant/legal decision, independent UAT or production approval. MFA is unchanged. The dependency-refresh lockfile is deliberately excluded from this feature bundle; retain/apply that earlier change separately.

Route: **`/financial-management/manual-journals`**. Reach it from **Journals** in the signed-in header or **Manual Journals** in Financial Management. It stays within `RequireAuth` but outside the broad finance route guard: a configured manager/cost-control approver must not be locked out simply because they are not on the finance team. Journal/line/approval reads use existing tenant RLS; the current database already permits tenant-member reads. No new read policy or anonymous route is introduced. This is not a new confidentiality restriction on journal reads.

## User workflow

1. Finance or company administration creates a balanced **draft**, with entry date, purpose, supporting reference and lines. Saving does not submit or post.
2. Amounts use the server-derived **company ledger currency**. The create API has no transaction-currency argument, so the UI does not falsely offer a currency switch. The entry form accepts plain positive decimal amounts, up to two decimals and 12 whole digits; it rejects invalid/exponent/negative/non-finite input rather than silently rounding.
3. Control lines require source type and source UUID (the open item's `source_id`, not the open-item row ID). These are currently explicit text fields, not a searchable open-item picker. The server must resolve the reference to this company and this control account.
4. The maker or company admin submits. A different eligible person opens the **server-derived approval queue**, reviews every line and confirms approve/reject. Final approval posts immediately; intermediate levels do not.
5. Rejection records its reason. The maker/admin reopens with a reason, creating a new round, corrects the draft with a reason, and resubmits. Earlier decisions remain and every required signature is collected again.
6. The maker/admin can withdraw an unposted draft/pending journal with a reason. A posted journal is read-only here; the authorized reversal/adjustment process remains separate.

The register is status-filtered and paginated (25 rows/page). Detail displays all decisions/rounds, current routing role, amounts, maker/submission timestamps, latest reason and final ledger entry/number. Historical edit line snapshots live in the protected platform audit, not in a newly widened audit-read API. User identities are displayed as their IDs rather than requiring an unrestricted directory lookup.

The active chart query is capped at 1,000 accounts; charts larger than that need a paginated/searchable picker. Existing drafts outside the form's supported precision are not silently rounded; they need a separately reviewed precision/picker enhancement if required. Full control-account reconciliation/difference reports are not implemented by this screen.

## Backend gaps found and fixed

Forward migration: **`20261205200000_manual_journal_draft_editor_and_queue.sql`**.

### Governed draft replacement

Previously there was no authenticated edit RPC, and RLS intentionally denied direct table writes. Reopening a journal was insufficient to let a business user save corrections.

New `fin_update_manual_journal(uuid,timestamptz,text,date,text,text,jsonb)`:

- Derives tenant/actor from the session; requires Finance/company administration and maker-or-company-admin authority.
- Locks the parent journal and accepts **draft only**.
- Requires the exact previously read `updated_at` timestamp and a correction reason, so concurrent/stale editors cannot silently overwrite each other.
- Replaces date/purpose/reference/lines atomically; reuses the governed path's active-account, date/period, balance and real control-reference validation. No posting occurs.
- Preserves maker, current round and all earlier approval rows.
- Writes `fin.manual_journal.edited` with actor/reason and before/after **header and line snapshots**, so figures from rejected rounds remain auditable after correction.
- Gets the existing tenant-read-only wrapper. No direct client table-write policy is opened.

### Queue repair

The pre-round queue omitted the no-chain single-checker case, omitted Finance's already-authorized override of differently named stage roles and filtered out people who signed any earlier round. The decision function already handled those cases; the queue did not match it.

The corrected queue includes eligible no-chain checkers and Finance/admin stage overrides, scopes prior signatures to the **current** round, still excludes the maker, and refuses missing/gapped role configuration. It does not relax decision authority, per-user ceilings or distinct-person approval. The previous queue was replayed inside a rolled-back local regression: it failed the new no-chain queue assertion (`queue-before-fix.log`).

### Non-finite amount guard

A rolled-back local probe reproduced the **existing create RPC accepting numeric `NaN` into a draft**. PostgreSQL numeric NaN equals itself and is greater than ordinary numbers, so the old positive/balanced constraints did not exclude it. No NaN journal was posted or retained by this probe.

Two additional table CHECKs reject NaN and positive/negative Infinity on manual-journal line amounts and header totals. These protect the existing create path as well as the new editor, without relaxing any maker-checker/immutability constraint. They validate existing data: if such a row already exists, migration must stop for investigation; it must not silently rewrite financial history. No global ledger-table change is proposed by this feature.

## Verification

- New model/component tests plus existing navigation tests: **59 tests / 3 files passed** (31 new tests and 28 existing navigation tests).
- Native PostgreSQL regression: **171 SQL files passed, 0 failed** after the final migration, including the new UI-support SQL file.
- Real two-session journal runner: **17 scenarios passed** (13 previous scenarios plus competing draft edits, submit-before-edit, edit-before-submit and rollback-before-waiting-edit). The runner observes actual blocking backend PIDs before release.
- New SQL assertions cover draft replacement/audit snapshots/no ledger, stale token, failed-replacement rollback, short reason, another finance user, admin authority, pending edit refusal, maker exclusion, fallback queue, Finance override, non-finance manager, rejected-round correction/reapproval, cross-tenant denial, inactive/control accounts, future dates, anonymous execution denial, and NaN/Infinity refusal through both create/edit.
- Focused TypeScript check of the new screen/editor/model/component tests and Playwright spec: passed. All four lint ratchets passed; baselines unchanged.
- New RPC argument names/composite return were checked against the real local catalog. Its matching typed declaration is included in `database.types.ts`. Full CLI generation/diff still needs the existing clean-stack CI check; no local Supabase generator run is claimed.
- `manual-journals.spec.ts` adds **two browser scenarios**: independent rejection/corrected-round/posting and maker withdrawal. Playwright discovery lists both, and the existing E2E workflow discovers the file automatically. **The browser scenarios were not executed locally** because this sandbox lacks the complete local Supabase HTTP/Auth stack. Discovery/typechecking is not browser execution.
- An earlier full SQL run overlapped a separate DDL-heavy regression probe and hit a deadlock in `test_delete_empty_tenant.sql`. Serial reruns passed; do not run independent mutation/DDL suites against the same disposable database concurrently.

Private local evidence: `/home/user/manual-journal-ui-evidence/`. The native server uses the existing prelude stand-ins, not a full hosted Supabase environment.

## Error handling and boundaries

Writes use a synchronous in-flight lock, disabled controls, explicit confirmation for financial decisions, required reasons and no automatic retry. Draft save errors keep entered values and require closing/reloading before another save; refresh checks for an already-completed ambiguous request. Server state/role/limit/gap errors are surfaced rather than converted into success. Queue/capability failures leave decision/create controls closed.

Detail/list responses use request-generation guards, and identity changes discard open editors/details. The server remains authoritative even when another user changes a journal while a dialog is open. Existing decision RPCs have no caller-supplied expected level/round, so this UI does not claim a new backend stale-level binding or general request-idempotency guarantee. Timestamp protection is specifically for draft edits.

No new full frontend build, full component/coverage suite, fresh hosted replay, hosted CI, actual browser run, independent UAT or production deployment is claimed. AE4 and the remaining AE5 browser/UAT evidence stay open. Previously settled owner policies are not reopened.

## Apply/release

Apply the ZIP **or** matching patch over reviewed main; do not apply both. This feature payload excludes `package-lock.json`. It includes the new migration and the RPC type declaration, plus route/navigation/screen/tests/docs changes. Applying files does not authorize a live migration.

Before merging/releasing:

1. Run normal Foundation CI, especially migration replay, generated-type comparison and the now-17-scenario concurrency runner.
2. Run E2E CI, including both new browser scenarios; resolve failures before calling the workflow browser-proven.
3. Review the queue and draft-editor migration; investigate any finite-CHECK validation failure rather than bypassing it.
4. Record independent user acceptance. Do not change AE4 or production approval merely because automated checks pass.
5. If deployment is explicitly authorized, apply the migration **before** shipping this frontend, so the new editor RPC and repaired queue exist.
