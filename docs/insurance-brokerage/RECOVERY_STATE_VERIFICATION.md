# Recovery-state verification follow-up

**Scope:** local tools, tests, CI wiring and recovery guidance. No application migration, financial rule, MFA behavior, live database, commit, push or deployment change in this pass. The user reports the generated-types CI issue resolved; this pass does not modify its CI check or re-edit generated types.

This supplements [the earlier financial/recovery evidence](FINANCIAL_RECOVERY_EVIDENCE.md), not a production approval or accountant/UAT signature.

## 1. Sequence state is now checked

The earlier restore drill compared table data but explicitly excluded sequences. Content manifests are now **format 2**, including sequences in public/auth/storage:

- `last_value` and `is_called` (resetting `is_called` changes the next generated value).
- Data type, start, increment, minimum/maximum, cache, cycle and owned-column dependencies.
- Bigint values stored as **strings**, avoiding JavaScript rounding above 2^53.

The integration suite uses a sequence starting at `9007199254740993` with increment 7. It verifies that both a changed last value and a changed `is_called` are detected while table data remains identical. It does not call nextval to inspect a sequence and therefore does not consume values during verification.

Format-1 manifests are rejected explicitly; regenerate from the quiescent synthetic source rather than silently skipping sequence verification. The tool still does not export a snapshot for a changing source. Sequences are non-MVCC state, so even the SQL snapshot is not a substitute for keeping the source idle until its dump completes. Equality does not independently prove that the source's sequence settings were safe.

## 2. Separate read-only security baseline audit

New modes in `scripts/verify-local-restore.mjs`:

```text
security-manifest baseline.json
  Capture the local source catalog. This does NOT approve that baseline.

audit-security baseline.json result.json
  Compare the guarded local target to the supplied baseline without changing grants.

verify content-manifest.json result.json
  Read-only comparison of existing target data, sequences and financial invariants.
```

The SQL is in `scripts/restore-security-snapshot.sql`. One read-only repeatable-read transaction captures:

| Area | Captured state |
|---|---|
| Owners and ACLs | Schema, table/view/materialized-view, sequence, enum/domain and function owners/grants; explicit column grants; grant options and grantors |
| Effective client privileges | anon/authenticated/service_role schema USAGE/CREATE, table privileges, sequence privileges and function EXECUTE, including PUBLIC/inherited grants as evaluated by PostgreSQL |
| Row-level security | Enabled/forced flags and policy roles, command, permissiveness, USING and WITH CHECK expressions |
| Function security | SECURITY DEFINER, leakproof/volatility/parallel flags, pinned search_path, configuration fingerprint and definition fingerprint |
| Financial/security guards | Application trigger definitions/enabled state, normalized internal constraint-trigger state, constraint definitions/validation/deferral and index definitions/readiness/uniqueness |
| Future grants | Global and scoped default-ACL entries, including empty-entry presence, creator roles and grant options |
| Role context | Role capability flags, role membership/grant options and fingerprints of relevant role/database settings |

Object identities and role names are normalized rather than comparing internal OIDs. Passwords, auth rows, tokens and raw function bodies are not captured. Non-search-path function settings and database/role settings are fingerprinted rather than written as raw setting values. Catalogs, policies and role names are still operationally sensitive: keep baselines/results private, outside this public repository.

The audit never restores permissions automatically. A mismatch creates a **FAIL_SECURITY_BASELINE_MISMATCH** result and exits nonzero. A match creates **PASS_LOCAL_SECURITY_BASELINE_MATCH_ONLY**, not a production-ready or universally secure verdict. A reviewed baseline, behavioral allowed/denied-role tests and independent acceptance are still required.

### Conservative comparison limitation

Fingerprinted definitions are intentionally not rewritten by an ad-hoc SQL normalizer. A dump/restore can reparse a semantically equivalent CHECK expression into a different associative AND grouping. This was observed for `ins_charge_catalogue_recipient_check`: nested AND versus flattened AND, with the same conditions. It appears as a constraint-definition mismatch requiring review; it is **not** evidence that this check was removed or weakened. Similarly, formatting/version differences can require review. Do not turn every mismatch into an automatic security-vulnerability claim or blindly rebaseline to silence it.

Scope is public/auth/storage plus role/default-ACL context, not every extension schema, every platform setting or every managed service. A baseline captured from an unsafe source can match another unsafe database. Catalog equality is not a substitute for exercising tenant isolation and intended RPC authorization.

## 3. Actual archive result: data match does not mean permissions match

A fresh custom archive using the repository backup options (`--no-owner --no-privileges`, schemas public/auth/storage) was restored atomically into a new local PostgreSQL 17.6 target with the necessary extensions.

| Check | Observed result |
|---|---|
| Content / sequence / financial check | **PASS**: 253 tables, 5,850 rows, 1 sequence and 246 posted journals; no content differences or existing integrity-check failures |
| Read-only security baseline comparison | **FAIL as expected**: ACLs, effective privileges, owners, default-ACL entries/grants differed; the CHECK-expression representation difference described above was also flagged |
| End-to-end timing | About 15 seconds for restore + content/sequence checks on this synthetic local dataset; **not a production RTO** |
| Automatic grant changes | **None** |

A concrete effective-privilege check (no RPC invocation) confirmed:

| Privilege | Local synthetic source | Isolated restored target |
|---|---|---|
| anon EXECUTE on `accept_invitation_atomic(uuid)` | denied | **allowed** |
| authenticated EXECUTE on the same service-only RPC | denied | **allowed** |
| authenticated SELECT on app_users | allowed (subject to RLS) | **denied** |

This is both over-permission and lost intended access in the scratch restore,
not merely ACL ordering noise. No claim is made that production has this restored
configuration; no live project was touched and the local target was not exposed
to customer traffic. No permission was automatically repaired by the checker.

This is why a content-only success cannot close the recovery gate. The backup format deliberately excludes owners/ACLs. Rebuild and independently test the intended security configuration from reviewed sources before exposing a recovered environment to users; do not treat captured raw SQL or a copied ACL list as automatically trusted remediation.

## 3A. Recovery ACL preservation follow-up

The initial synthetic archive experiment used both \`--no-owner\` and
\`--no-privileges\` at dump time, then repeated \`--no-privileges\` at restore
time. That explicitly removed object ACLs and default ACLs. It explains the
observed critical differences: the service-only invitation RPC became
executable by \`anon\` and \`authenticated\`, while \`authenticated\` lost SELECT
on \`app_users\`. This is a restore-procedure defect, not evidence that the
live production database had those permissions.

The recovery workflow is being corrected to retain ACLs/default ACLs in the
encrypted archive while keeping \`--no-owner\` so source owner names are not
blindly imposed on a new environment. The local restore verifier now checks
those five critical privilege boundaries immediately after restore. Ownership
still requires deliberate remapping/review, and the full catalog audit must
still be examined; a passing critical-ACL check is not a full security pass.

**Validation required before E6 can close:** create a fresh synthetic archive
with the revised backup options, restore it with the revised command, verify
the five critical privilege boundaries, run the full read-only security
comparison, investigate any owner/default-ACL/constraint differences, and
exercise allowed/denied RPC and tenant access. This change alone does not claim
that the revised archive has already passed that drill. The actual encrypted
off-site restore, storage bytes, project settings, secrets, login/email,
measured RPO/RTO and independent review remain outstanding.

## 4. Integration and connection-safety tests

### Ten real PostgreSQL integration scenarios passed

`node scripts/test-recovery-state.mjs` runs only against a disposable local `*_restore_test` source. It adds a synthetic balanced journal and temporary-named bigint sequence, creates its own randomly named clones, and drops only its clones/test sequence. It never drops the source. The journal fixture remains in the explicitly disposable source.

1. Unchanged clone passes data, bigint-sequence and security-baseline comparison.
2. Changed sequence last_value is detected.
3. Changed sequence is_called is detected.
4. Added anon table grant is detected in ACL/effective sections even though content verification still passes.
5. Disabled RLS is detected.
6. An extra permissive SELECT policy is detected.
7. Changing acceptance RPC from SECURITY DEFINER to invoker is detected in the **scratch clone only**; application definitions/migrations are not changed by this test.
8. Reopening global PUBLIC function defaults is detected in the scratch clone.
9. Disabling the journal immutability trigger is detected in the scratch clone.
10. Legacy content format 1 is rejected, requiring regeneration.

The runner and its dedicated disposable source are wired into the existing local-stack CI job. Local execution is recorded; **remote CI has not been run or claimed here**.

### Nineteen no-database safety tests passed

A socket-prefixed `PGHOST` such as `/tmp,production.example.test` was previously accepted by the simple `startsWith('/')` guard. libpq supports comma-separated host fallback, so a missing socket could then fall through to a remote host. The restore tool and all six local financial/invitation concurrency runners now reject commas in socket-host values.

Tests deliberately remove PostgreSQL executables from PATH and verify rejection before any connection attempt for remote/multiple/fallback hosts, service/host-address/PGOPTIONS overrides, wrong database naming, untrusted archive acknowledgment and the new modes. Six additional checks cover the concurrency runners' socket-plus-remote case.

There was **no attempted remote connection** in these negative tests. These guards reduce accidental misuse; they are not a sandbox against a malicious SQL archive, local tunnel, DNS change or compromised local service.

## 5. Run it safely

With PostgreSQL 17+, Node 22.18+ and psql/createdb/dropdb on PATH, first provision a **quiescent, migrated, disposable local** source named `recovery_state_restore_test`. Do not point this at the live project or change the guard to accept its database name. The integration runner needs local CREATE DATABASE privileges to create its own clones.

PowerShell, after configuring the local PGHOST/PGPORT/PGUSER/credential environment securely:

```powershell
$env:PGDATABASE = 'recovery_state_restore_test'
node --test scripts/verify-local-restore.test.mjs
node scripts/test-recovery-state.mjs
```

Bash:

```bash
# PGHOST/PGPORT/PGUSER must already identify the isolated LOCAL server.
PGDATABASE=recovery_state_restore_test node --test scripts/verify-local-restore.test.mjs
PGDATABASE=recovery_state_restore_test node scripts/test-recovery-state.mjs
```

The full archive/content/security sequence is in [the operations runbook](../OPERATIONS.md). Choose fresh evidence filenames; existing outputs are not overwritten. Never commit real backups, security snapshots, manifests or credential/log contents.

## 6. Evidence and remaining gates

Raw local evidence (not committed): `/home/user/recovery-state-evidence/`:

- `integration-final.log`: ten real local scenarios passed.
- `guard-tests-final.log`: nineteen pre-connection safety tests passed.
- `restore-result.json`: successful atomic content/sequence drill.
- `restored-security-audit.json`: explicitly failed security-baseline comparison.
- `effective-privilege-example.log`: allowed/denied comparison above, no invocation.

The earlier 170-file SQL and 876 logic/Edge/API results remain historical evidence of their respective passes; they were not rerun or relabeled as new coverage for this tool-only change. The native harness still uses Supabase-shaped stand-ins and omits pg_cron/pg_stat_statements extension creation. Full Supabase/remote CI, frontend build and full Playwright/UAT remain unverified here.

**E6 remains OPEN:** no actual off-site encrypted production backup was retrieved/decrypted, no live permissions were restored, and storage bytes, project configuration/secrets, login/email, real RPO/RTO and independent reviewer acceptance remain outstanding. No owner-confirmed accounting requirements or professional sign-off flags were changed in this pass.
