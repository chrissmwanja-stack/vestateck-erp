# Non-MFA hardening — implementation and read-only live review

Review date: 5 December 2026 (user-local date). Base: `77af668`.
Branch: `fix/non-mfa-security-hardening`.

**Status: local implementation and verification complete for the scope below. Changes remain uncommitted. Nothing pushed, deployed, or changed in production. MFA behavior is untouched.**

## Implemented locally

### 1. Close the actual default function-EXECUTE gap

`20261205160000_revoke_global_default_function_execute.sql` fixes the global PostgreSQL default, not just the public-schema addition. Per-schema defaults add to global defaults; the previous schema-only REVOKE did not remove built-in PUBLIC EXECUTE.

- Future postgres-created functions no longer inherit client EXECUTE; explicitly granted RPCs remain possible.
- Existing function ACLs and CREATE OR REPLACE grants are not swept or removed.
- Both a global-plus-schema catalog audit and rolled-back behavioral probes cover the correction. The latter actually invoke functions under anon/authenticated/service_role.
- The migration attempts the corresponding managed `supabase_admin` correction, with an explicit notice if the hosted migration role lacks permission. This is **not** a guarantee that managed-role defaults can be changed in production.
- Global default changes affect future postgres-created functions in all schemas. Review extension installation/upgrade behavior and explicitly grant intended entry points.

### 2. Transactional invitation acceptance

`20261205170000_atomic_invitation_acceptance.sql` introduces `accept_invitation_atomic(uuid)`, executable only by service_role (and the owner). The Edge handler verifies the bearer session and passes only that verified user ID; tenant, email, grants, and status come from the database.

- Confirmed, active identity required; deleted/banned identities and suspended tenants refused.
- Account creation or intended legacy company-admin completion, module grants, finance access, invitation acceptance and pending-tenant activation happen in one transaction.
- An error at a late step rolls earlier changes back.
- Existing cross-tenant/email account conflicts and mismatched module roles fail closed, rather than silently treating conflicting grants as successful.
- Accepted retries return routing information without restoring subsequently removed access. An unrelated app_users row alone is not treated as successful acceptance.
- Acceptance and revocation lock the invitation before state-sensitive changes; same-identity acceptance retries serialize on the auth identity row. The revoke function preserves its existing authorization shape and platform-event logging.
- SQL errors are mapped to generic client messages; raw database context is not returned by acceptance.
- Shared database types include the new RPC.

An existing lower-privilege module grant that conflicts with a company-admin invitation deliberately yields a conflict; administrators must resolve/reissue rather than acceptance silently overwriting it. Revoking an already accepted invitation remains refused; removing an accepted user's access is a separate administrative operation.

### 3. Smaller authorization and input fixes

- Shared object-only JSON parsing returns client errors for malformed/non-object bodies in the five affected handlers.
- Tenant-name duplicate lookup treats LIKE wildcard characters literally.
- Invitation email normalization and input checks hardened.
- Resend authorization precedes invitation lookup; company-admin lookup is tenant/member scoped, and status is disclosed only after authorization. Expired-to-pending transition is conditional and reports concurrent changes instead of overwriting them.
- Insurance document generation requires capability and caller tenant before service-role policy lookup, scopes that lookup to the caller tenant, and sanitizes storage filename components.
- Purchase-order generated HTML escapes interpolated data.

Email delivery is an external side effect, not part of the SQL transaction. A resend racing a state change may still send an unusable email; it must not recreate revoked access. Existing multi-step tenant/invite creation is not represented as fully transactional by this work.

### 4. Telemetry credential reduction

A shared bounded redactor is used by the browser reporter and, independently, both API collectors. URL fields omit credentials, queries and fragments; known sensitive object keys, bearer tokens, JWTs and credential assignments are masked in free text, including JSON error strings. Recursive processing is depth/entry limited.

This is defense in depth, not a general PII classifier or a promise that arbitrary secrets embedded in arbitrary free text or URL paths can be recognized. Avoid logging sensitive payloads in the first place.

## Read-only production findings

Inspected the connected `vestateck-erp` Supabase project. No migrations, accounts, grants, sessions or settings were changed remotely.

- Migration ledger included `20261205120000`, `20261205140000` and `20261205150000`; the two new local migrations are not deployed.
- All eleven reviewed internal helper functions denied EXECUTE to both anon and authenticated.
- The global default gap was confirmed: public-schema defaults did not remove the built-in global PUBLIC grant. `supabase_admin` also had an exposed creation-default configuration. These remain production follow-ups until an authorized rollout and recheck.
- All eleven reviewed `@test.local` identities were banned until 2126-12-05, had zero current sessions and no company/platform-admin flags at review time.

That last result establishes current lockdown of the identified accounts, **not** that those identities never had access or never performed actions historically. A historical-access conclusion needs the relevant retained auth/platform/application audit logs and retention coverage.

## Verification completed

| Check | Result | Evidence under `/home/user/hardening-evidence/` |
|---|---|---|
| Logic + Edge + API Vitest projects | **876 passed, 60 files**, no expected failures | `unit-suite-final.log` |
| Focused auth context / route-gate components | **7 passed, 2 files** | `auth-components-final.log` |
| All top-level SQL regression files | **170 passed, 0 failed** | `sql-summary-final.log`, `sql-suite-final.log` |
| Security authorization suite (included in SQL total) | **401 passed, 0 failed, 0 gap notices** | `authorization-suite.log`, final SQL log |
| Two-session invitation races | **3 scenarios passed** | `invitation-concurrency.log` |
| Edge TypeScript check | Passed | `edge-typecheck.log` |
| Focused telemetry/API TypeScript check | Passed | `changed-typecheck.log`, `tsconfig.changed.json` |
| Four lint ratchets | Passed; existing baselines unchanged | `lint.log` |
| New migration policy checks | Both files passed | `migration-policy.log` |
| Whitespace/conflict-marker diff check | `git diff --check` passed | Local command |

The new concurrency runner is wired into the existing local-stack CI job, using its own disposable cloned database. It rejects remote hosts and database names outside its disposable-test convention. It verifies that the losing session really blocks before releasing the winner, rather than relying only on timing.

The migration-policy script normally checks committed HEAD additions, so it cannot see these untracked local migrations. Its same checks were run using an evidence-only wrapper that substitutes the two new paths; the repository policy checker itself was not weakened.

### SQL test-harness compatibility

Closing global defaults exposed a real test-harness dependency: simulated client roles had relied on implicit EXECUTE on test helpers. 134 SQL files now include a support file after BEGIN that explicitly grants test helper defaults **only in the current session's temporary schema**. The rolled-back authorization-test schema explicitly grants its own helpers. No application-schema client grants are reopened.

A repeated full-suite run also exposed an existing nondeterministic beneficiaries fixture: an unordered LIMIT 1 could select a second 400,000 claim instead of the already-paid claim. The test now pins the intended fixture ID. It passed five consecutive focused repetitions, followed by the clean 170-file full run. No beneficiary/payment business rule was changed.

### Verification limits

The database harness uses native PostgreSQL 17.6, the repository prelude stand-ins, the baseline and all subsequent migrations, and local seed data. Baseline pg_cron/pg_stat_statements extension creation was omitted. It is not a full hosted Supabase environment or proof of a clean Supabase shadow replay.

No full frontend production build, full component suite, coverage run, Playwright run or remote CI result is claimed. Focused type checks are not a full monorepo typecheck. Earlier build attempts were resource-limited. Operational backup/restore recovery evidence, broader financial workflow validation and accounting/UAT release gates remain separate work; already owner-decided accounting requirements are not reopened here.

## Safe next steps — require authorization before live changes

1. Review and commit this local branch under the intended author identity; no Git author identity is currently configured in the sandbox. Nothing was committed under an invented identity.
2. Run the full local Supabase/CI pipeline and frontend build in adequate resources, including existing app entry-point and extension compatibility checks under closed defaults.
3. Take/verify the required recovery evidence and use the normal release review gate.
4. If deployment is authorized: deploy the database migrations **before** the new acceptance Edge Function, then deploy the affected Edge/API/frontend pieces through the normal pipeline. Keep the acceptance migration in place if rolling back the Edge handler; do not casually restore open global EXECUTE defaults.
5. Recheck effective global/schema defaults for every application-function creator, explicitly resolve any `supabase_admin` permission notice with the platform owner, re-audit client-callable functions, and smoke-test invite acceptance/retry/revoke/resend and document generation in staging before production.
6. If historical test-admin activity assurance is required, review retained logs separately. Current bans and empty sessions are not a historical forensic clearance.

## Subsequent local financial/recovery pass

See `insurance-brokerage/FINANCIAL_RECOVERY_EVIDENCE.md` for the next pass: a
reproduced cross-policy commission-transfer shared-position race and forward
migration `20261205180000`, four transfer checks, 32 existing financial races, a
fresh 170-file SQL pass, and a synthetic restore/content-verification drill.
This adds local changes beyond the original 166-file ZIP/patch; those original
downloads are historical snapshots and do not include this follow-up. No push,
deployment, live change, MFA behavior change or new professional/UAT approval.

## Recovery-state verification follow-up

`insurance-brokerage/RECOVERY_STATE_VERIFICATION.md` records the subsequent
local tool-only pass: sequence-aware content manifests, read-only security
baseline comparison, 10 real PostgreSQL scenarios and 19 no-database guard tests.
No application migration or MFA behavior changed in that pass. The generated-type
format fix was already made separately; the user reports its CI issue resolved.
A matching synthetic restore still fails its security comparison, so real off-site
recovery and independent acceptance remain open. Earlier ZIP/patch files remain
snapshots of earlier work, not automatically updated downloads.

## Manual-journal concurrency follow-up

`insurance-brokerage/MANUAL_JOURNAL_CONCURRENCY.md` records 13 native
PostgreSQL scenarios and nine no-database guard tests. Existing approval row
locking serialized retries/competing decisions without an approval-function
change. The pass separately reproduced maker withdrawal failing its own
maker-checker CHECK; forward migration `20261205190000` fixes the withdrawal
RPC's misuse of checker fields and adds an atomic withdrawal audit event.
The CHECK, roles, RLS and MFA are unchanged. The local AE5 concurrency evidence
is now present; UI/UAT and professional/production gates remain open.
