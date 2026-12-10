# Operations runbook

How to keep VestaPortal running and how to recover when it is not. Items marked
**TODO** need a value only the owner has (a URL, a name); fill them in once and
commit.

**Last reconciled:** 10 December 2026 against remote `main` at `e836b4ffdab79b39d1a7c8e8eb85e29ced63fdbe`. The latest main commit adds the recovery audit report and does not change the operational procedures. The recovery-state verification includes sequence checks and a separate read-only permissions comparison. The synthetic restore matched data and sequence state but failed the security comparison; E6 remains open. See the recovery evidence records below before treating any restore as safe for user access. The local Windows working copy was not fetched as part of this documentation review.

## 1. What runs where

| Piece | Where | Deployed by |
|---|---|---|
| Web app (`apps/web`) and `/api/*` routes | Vercel | Push to `main` |
| Database, auth, edge functions | Supabase project `xownbroirovedkmqyybc` | Migrations applied by hand (`apply_migration` or the CLI); functions deployed with the CLI |
| CI | GitHub Actions (`.github/workflows`) | n/a |
| Off-platform database backups | S3-compatible bucket (**TODO**: name the provider and bucket) | `db-backup.yml` |

## 2. Backups

### What is backed up

`.github/workflows/db-backup.yml` runs every day at 01:30 UTC. It takes a
`pg_dump` of the `public`, `auth` and `storage` schemas, including explicit ACLs and default privileges (but remapping object ownership on restore), checks the file is
readable and not tiny, encrypts it with an **age** public key, and uploads it
to the bucket under `db/vestaportal-<UTC timestamp>.dump.age`. It is never
attached to the workflow run, because the repository is public.

Not covered: the files stored in Supabase Storage (the dump holds only their
metadata), Supabase project settings, and edge-function secrets. Keep the list
in section 6 so the secrets can be re-created.

### One-time setup

1. **Make an age key pair** on a trusted machine (`winget install
   FiloSottile.age`, then `age-keygen -o vestaportal-backup.key`). The file
   prints the public key (`age1...`). Store the private key file in a password
   manager and on one offline copy. If it is lost, every backup is unreadable.
2. **Create the bucket** (Cloudflare R2 has a free tier and no egress fees;
   Backblaze B2 and S3 also work). Add a lifecycle rule that deletes objects
   under `db/` after 30 days. Create an access key limited to this bucket.
3. **Create a database connection string for the session pooler.** In the
   Supabase dashboard: Connect, then Session pooler. It looks like
   `postgresql://postgres.<ref>:<password>@aws-0-<region>.pooler.supabase.com:5432/postgres`.
   Use the pooler because GitHub runners are IPv4 and the direct host is IPv6
   only. Consider a dedicated read-only database role instead of `postgres`.
4. **Add the six repository secrets** listed at the top of `db-backup.yml`.
5. **Set `PG_MAJOR`** in the workflow to the project's Postgres major version
   (Dashboard, Settings, Infrastructure).
6. **Run it once by hand** (Actions, Database backup, Run workflow) and confirm
   the object appears in the bucket. Then do the restore drill below before
   trusting it.

### Restore drill (after setup, then every quarter)

**Never restore into production for a drill. Do not ignore restore errors.**
A readable archive or matching row counts alone do not prove recoverability.
An archive can contain executable SQL: inspect provenance and only restore a
trusted archive in an isolated environment with no outbound access or production
credentials. Keep real backups, manifests and logs private; do not commit or
upload them to this public repository or a shared assistant workspace.

Use two separate evidence levels:

1. **Local synthetic content drill:** exercises the mechanics without production
   data. `scripts/verify-local-restore.mjs` fails closed on remote connection
   options/non-disposable database names, nonempty targets, restore errors,
   content mismatches and financial-integrity failures. This is NOT E6 closure.
2. **Off-site recovery exercise:** an authorized operator retrieves an actual
   encrypted object, verifies its identity, decrypts with the separately held key,
   restores in an approved isolated Supabase-compatible environment, reconciles
   the data and security state, restores storage bytes/settings/secrets, and
   demonstrates login and business workflows. Record independent review, the
   actual recovery point and elapsed end-to-end recovery time. E6 also requires
   the staging-project exercise in the insurance acceptance plan.

#### Reproducible synthetic content drill

Requires Node 22+, matching PostgreSQL clients, an existing isolated local server
and a **quiescent synthetic source**, fully migrated and containing posted journals.
No real customer data. The source name must end in `_restore_test`.
The manifest and external pg_dump are separate snapshots: do not allow writes
between them. A changing source needs an exported-snapshot backup procedure,
which this local-only tool intentionally does not implement.

Example Bash (adapt the socket/port and names to your local server):

```bash
export PGHOST=/path/to/local/socket PGPORT=5433 PGUSER=postgres
export PGDATABASE=financial_source_restore_test
umask 077
# PRIVATE_DIR must be a private directory outside the repository.
: "${PRIVATE_DIR:?Set an existing private output directory}"
node scripts/verify-local-restore.mjs manifest "$PRIVATE_DIR/source.json"
# Separate, PRIVATE catalog baseline. Capture is not security approval.
node scripts/verify-local-restore.mjs security-manifest "$PRIVATE_DIR/security.json"
pg_dump --format=custom --no-owner \
  --schema=public --schema=auth --schema=storage \
  --file="$PRIVATE_DIR/synthetic.dump"

# New disposable database ONLY. No --clean, CASCADE, trigger-disable or error-ignore.
createdb financial_target_restore_test
export PGDATABASE=financial_target_restore_test
# The archive creates public itself. This command refuses if public is nonempty.
psql -X -v ON_ERROR_STOP=1 -c 'drop schema public;'
# Install the precise platform/extension prerequisites absent from the archive.
# For the repository's plain-PG synthetic harness these were:
psql -X -v ON_ERROR_STOP=1 -c 'create schema extensions;
  create extension pgcrypto with schema extensions;
  create extension "uuid-ossp" with schema extensions;
  create extension btree_gist with schema extensions;'
node scripts/verify-local-restore.mjs restore \
  "$PRIVATE_DIR/synthetic.dump" "$PRIVATE_DIR/source.json" \
  "$PRIVATE_DIR/result.json" --trusted-archive
# Data success alone does not approve recovery. A mismatch here returns nonzero:
node scripts/verify-local-restore.mjs audit-security \
  "$PRIVATE_DIR/security.json" "$PRIVATE_DIR/security-result.json"
```

The restore uses `--single-transaction --exit-on-error` and compares all table
content fingerprints and counts in public/auth/storage, sequence state/definitions
(including last_value and is_called, bigint-safe), posted-journal base balance,
cross-tenant journal-line, orphan app-user and invalid-index checks. Content
manifest format 2 is required; regenerate older manifests from the idle source.
A failed restore rolls back the archive transaction. A failed post-restore
comparison leaves the disposable database for diagnosis but writes no success
record. Evidence output must use a new filename; stale records are not overwritten.
Large datasets may need a streaming verifier instead of the local ordered hash
aggregation. Content fingerprints are operational checksums, not authenticity
proof. The separate read-only `audit-security` mode compares owners/ACLs, default
grants, effective client privileges, RLS policies, function/trigger/constraint
security state and role context to the supplied baseline. It does not approve the
baseline or change grants. A mismatch produces a FAIL result and a nonzero exit;
it must not be dismissed just because data matched. Definition fingerprints can
also flag equivalent PostgreSQL reparse/formatting changes: review, do not blindly
rebaseline. The tool still does **not** verify storage object bytes, actual secrets,
login or production RPO/RTO. In particular, the earlier synthetic archive was created/restored with `--no-privileges`,
so it omitted ACLs/default ACLs; content and sequence checks passed but its security
comparison FAILED. The backup and restore commands now retain ACLs/default ACLs while
remapping object owners. A fresh synthetic archive restore and full security audit are
still required before treating the revised process as verified. Review owner remapping,
then exercise allowed/denied permissions before allowing any user access. See
[recovery-state verification](insurance-brokerage/RECOVERY_STATE_VERIFICATION.md)
for coverage, limits, integration commands and the local-only connection guards.

#### Recovery evidence record

| Exercise | Source | Result | Timing / limitations |
|---|---|---|---|
| Local synthetic mechanics, this hardening review | Locally generated archive of committed financial-test fixtures, no production backup | PASS: 253 tables, 5,850 rows, 246 posted journals; all content fingerprints/counts matched; zero unbalanced posted entries, cross-tenant lines, orphan app users or invalid indexes. Truncated-archive and wrong-manifest negative checks refused success | About 8.3 seconds for restore + content checks only; not an RTO. See `insurance-brokerage/FINANCIAL_RECOVERY_EVIDENCE.md` |
| Follow-up content + sequence + separate security audit | New local archive with the same synthetic financial rows | Content/sequence PASS (253 tables, 5,850 rows, 246 posted journals, 1 sequence); security comparison FAIL, correctly exposing omitted owners/ACLs/defaults and flagging one CHECK-expression representation difference | About 15 seconds for restore + content/sequence checks; not an RTO. 10 local integration scenarios and 19 pre-connection safety tests passed; see `insurance-brokerage/RECOVERY_STATE_VERIFICATION.md` |
| Actual encrypted off-site recovery + staging exercise (E6) | Not supplied/retrieved in this review | **OPEN** | No evidence of bucket retrieval, key availability, storage-byte restoration, effective ACL recovery, login, measured RPO/RTO or independent sign-off |

### Recovering production from a backup — controlled plan, not a one-line command

1. Name the incident owner and independent reviewer. Stop all writes through a
   reviewed maintenance/containment procedure, including integrations and workers;
   pausing a frontend deployment alone does not stop API/database writes.
2. Identify the last **verified recoverable** snapshot, its hash/provenance,
   schema/migration version and covered components. Preserve the damaged system
   and investigation evidence. Do not overwrite it during recovery.
3. Provision a new isolated, compatible Supabase environment. Resolve platform
   roles, extensions, auth/storage versions and application migration alignment.
   Rehearse the exact schema/data restore sequence in that environment first.
   Do not blindly restore data over freshly seeded migrations: seeded rows and
   active business triggers can conflict. Do not suppress errors or globally
   disable triggers as an improvised fix; any approved bypass requires explicit
   FK/constraint, audit, accounting and security revalidation afterwards.
4. Restore with error-stop behavior. Reconcile content to a manifest captured at
   the backup snapshot (where available), GL trial balance, AR/AP/client/insurer/
   claim subledgers, banks, FX, sequences, constraints and data coverage. Rebuild
   owners/ACLs/default privileges from reviewed sources because the off-site
   archive omits them; test RLS, role isolation and allowed/denied RPC execution.
5. Restore object-storage bytes as well as metadata; check downloaded sample
   documents and permissions. Re-create project configuration, schedules and
   secrets securely. Test login/recovery/email and key business workflows using
   controlled staging identities before reconnecting customers.
6. Obtain independent approval, update endpoints/secrets through the deployment
   process, then monitor the cutover and keep a reversal/containment plan.
7. Record the actual recovery point and end-to-end recovery time. Reconcile
   post-backup activity from reliable external evidence with finance approval;
   do not bulk replay payments blindly or edit immutable posted journals.

A nightly schedule is **not a guaranteed 24-hour maximum loss**. Failed/missing
runs, corrupt archives, lost keys or excluded storage/configuration can make the
recoverable point older or recovery impossible. Set owner-approved RPO/RTO,
monitor backup age and failure alerts, verify restore drills, and evaluate PITR
against those objectives. Do not invent accepted targets or claim PITR restores
all excluded components.

## 3. Monitoring

| Signal | State today | What to do |
|---|---|---|
| Uptime of app and database | Not configured in the repo | Add an external monitor (UptimeRobot, Better Stack) on `https://<project-ref>.supabase.co/rest/v1/rpc/health_check` (POST, `apikey` header, expect `status: ok`) and one on the Vercel app URL (**TODO**). Alert to email and phone. |
| Client-side errors | `/api/client-errors` writes one `console.error` line per error to the Vercel function logs | In Vercel, add a log drain or a log alert on the string `[client-error]`. Without this nobody is told. The endpoint's rate limit is in memory, so it is per function instance, not global. |
| CSP violations | `/api/csp-report` | Same: alert on its log line, or review weekly. |
| Edge function errors | Supabase dashboard, Edge Functions, Logs | Check after each deploy. A `[cors] ALLOWED_ORIGINS is not set` warning means browser calls are being blocked. |
| Database keep-alive | `supabase-keepalive.yml` every 3 days | Only needed on the Free plan; it keeps the project from pausing. |
| Backup success | `db-backup.yml` | A failed run emails the repository owner. Keep GitHub notifications for failed workflows on. |
| Dependency and secret scanning | `security-scan.yml`, Dependabot | Read the weekly results. |

### Monitoring activation register (10 December 2026)

The table above describes the intended signals; this register distinguishes repository support from an actually configured monitor. Do not mark a signal active until the endpoint, recipient and a test alert are recorded.

| Signal | Current state from repository evidence | Activation evidence required | Owner |
|---|---|---|---|
| Vercel app uptime | Not configured in the repository | Production app URL, external probe, expected response and a test alert received | TODO |
| Supabase REST/database health | Health-check RPC exists; external monitor not configured | Project URL, authenticated POST probe using a restricted monitor key where supported, expected `status: ok`, alert test | TODO |
| Client-side error log alerts | Endpoint logs errors; external log alert/drain not evidenced | Vercel log query, threshold/window, destination and test event | TODO |
| CSP violation alerts | Reporting endpoint exists; alert/review schedule not evidenced | Vercel log query or weekly reviewer, destination and test event | TODO |
| Edge Function failures | Dashboard logs available; proactive alert not evidenced | Function-specific failure alert or named daily/after-deploy reviewer; test notification | TODO |
| Database backup failures | Workflow documents email notification on failed run | Confirm repository owner notifications are enabled; run a controlled workflow test and verify alert receipt | TODO |
| Dependency/security alerts | Dependabot and security-scan workflow configured | Confirm alerts/PR notifications are enabled and assign a weekly reviewer | TODO |
| Scheduled jobs / keepalive | Workflow exists for keepalive; application scheduled jobs need independent verification | Inventory schedules, last-success timestamps, failure alert and named reviewer | TODO |

For every activated monitor, record: monitor name, exact endpoint (never credentials), interval, timeout, expected response, failure threshold, notification destination, owner, last test date and runbook link. Keep keys/secrets in the relevant provider's secret store, never in this file.

**Current conclusion:** repository-level logging and GitHub workflow checks exist, but external uptime, application-log and edge-function alerting is not yet evidenced as operational. Do not describe the platform as fully monitored until the activation register has test evidence.
## 4. Incident response

1. **Decide the size.** Data leak or wrong money posted: stop and treat as
   serious. App down: serious if users cannot work. Cosmetic bug: ordinary
   fix.
2. **Contain first.** Leak: rotate the exposed key or password (section 6),
   revoke sessions, and restrict the affected table or function with a
   migration. Wrong postings: do not edit journals; use the void and reverse
   functions so the audit trail stays intact.
3. **Roll back the web app** in Vercel (Deployments, previous deployment,
   Promote). This is instant and does not touch the database.
4. **Database changes are not rolled back; they are fixed forward.** Applied
   migrations are never edited (`supabase/MIGRATION_POLICY.md`). Write a new
   migration that undoes the change, test it on a fresh replay, apply it. New
   migrations must not use `DROP COLUMN` or `DROP TABLE` on existing objects.
5. **Write it down** within a day: what happened, when it started, what fixed
   it, and which check would have caught it. Add that check to CI or this file.

## 5. After every deploy

- [ ] CI was green on the merged PR (all eight required checks).
- [ ] If a migration was applied: `supabase_migrations.schema_migrations` has
      the version, and the file in the repo is named with that exact version.
- [ ] If edge functions were deployed: `ALLOWED_ORIGINS` is set
      (`supabase secrets list` shows the name) and includes the production app
      origin; sign in and open one screen that calls a function (invite a user
      or generate a PO).
- [ ] The monitors in section 3 are green.
- [ ] Supabase advisors (security and performance) show nothing new.

## 6. Secrets inventory

Names only. Never write values in this file or anywhere in the repository.

| Name | Where it lives | Used by |
|---|---|---|
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | Vercel environment | Web app (public by design) |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY` | GitHub Actions secrets | `supabase-keepalive.yml` |
| `SUPABASE_DB_URL`, `BACKUP_AGE_RECIPIENT`, `BACKUP_S3_BUCKET`, `BACKUP_S3_ENDPOINT`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` | GitHub Actions secrets | `db-backup.yml` |
| age private key | Password manager and one offline copy | Decrypting backups; **not** in GitHub |
| `ALLOWED_ORIGINS` | Supabase edge-function secrets | CORS allowlist (`supabase/functions/_shared/cors.ts`) |
| `OPERATOR_DIGEST_SECRET` | Supabase edge-function secrets and the scheduler | `send-operator-digest` |
| `BOOTSTRAP_ADMIN_CODE` | Supabase edge-function secrets | `bootstrap-admin` |
| Supabase service-role key | Supabase (injected into functions); never in the browser or in GitHub | Edge functions |

If any of these is exposed: rotate it, redeploy whatever reads it, then check
the logs for use of the old one.
