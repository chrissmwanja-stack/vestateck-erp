# Dependency maintenance policy

**Reviewed against:** `main` at `e836b4ffdab79b39d1a7c8e8eb85e29ced63fdbe` (10 December 2026)  
**Owner:** Platform engineering owner (assign a named person in the operational handover)  
**Purpose:** make automated and manual dependency updates repeatable without weakening the existing CI gates.

## 1. Current controls

| Control | Current repository configuration | What it does not prove |
|---|---|---|
| Dependabot — npm | `.github/dependabot.yml`, weekly Monday, root workspace, grouped minor/patch PRs, maximum five open PRs | Does not review compatibility, runtime behavior, licenses or vendored packages |
| Dependabot — GitHub Actions | Weekly Monday, maximum three open PRs | Does not prove action permissions or workflow behavior remain safe |
| npm audit | `.github/workflows/security-scan.yml`; fails on HIGH/CRITICAL production dependency advisories | The vendored SheetJS tarball is not visible to npm audit; Deno URL imports are outside npm's dependency graph |
| Gitleaks | Same security workflow | Detects supported secret patterns; it is not a complete secret-management review |
| Lockfile | Root `package-lock.json` for npm workspaces | Integrity and reproducibility still depend on review and CI using the lockfile |

Dependabot is an update proposer, not an auto-merge policy. Every update PR must pass the repository's required checks and receive human review.

## 2. Dependencies requiring manual review

### Vendored SheetJS / xlsx

The web app installs `xlsx` from `file:../../vendor/xlsx-0.20.3.tgz`. The lockfile pins the local archive and its integrity hash. npm audit cannot inspect the contents of this vendored tarball.

For each monthly dependency review, and immediately when a relevant security advisory is published:

1. Check the official SheetJS release and security information.
2. Verify the provenance and integrity of any replacement archive; do not replace it with an unverified registry package or arbitrary mirror.
3. Update the vendored archive reference and `package-lock.json` together.
4. Run import/export tests for the spreadsheets used by the application, plus the normal build and security workflow.
5. Record the upstream version, source, integrity hash, date and reviewer in the PR.

### Supabase Edge Function URL imports

The inspected function imports pin these remote module versions:

- `https://deno.land/std@0.224.0/http/server.ts`
- `https://esm.sh/@supabase/supabase-js@2.45.0`
- `https://esm.sh/pdf-lib@1.17.1` (PDF-producing functions)

Dependabot does not update these URL imports. Review the upstream release notes and security advisories monthly and when a security notice is published. Any bump must update the relevant import URLs and TypeScript shims/test stubs consistently, then run the edge-function unit tests and the deployed staging smoke test for the affected function. Do not assume npm audit covers these modules.

## 3. Routine cadence

### Weekly — automated PR queue

- Review Dependabot PRs for npm and GitHub Actions.
- Prioritise security updates over routine updates.
- Check release notes and breaking changes; inspect lockfile changes.
- Confirm the required CI checks and security scan pass.
- Merge only after a human reviewer confirms compatibility and no unexpected permission/workflow changes.

### Monthly — manual dependency sweep

- Review vendored `xlsx` and pinned Deno URL imports.
- Review Dependabot alerts and dismissed/ignored advisories; each dismissal needs a reason and review date.
- Check direct dependencies for abandoned packages, unsupported major versions and transitive dependency risk.
- Check that CI still uses reproducible installation (`npm ci`) and that the lockfile is committed.
- Record the review date, reviewed package groups, findings and owner in the maintenance log below.

### Quarterly — platform compatibility review

- Review Node.js, Supabase CLI/runtime, PostgreSQL major version and GitHub Actions runner compatibility.
- Plan major upgrades separately from routine patch/minor PRs.
- Test major upgrades on a branch with migration replay, build, unit/SQL/E2E suites and staging smoke tests before production rollout.
- Review dependency licenses and package provenance for new direct dependencies.

## 4. Update PR acceptance checklist

- [ ] Change is limited to the intended dependency or workflow.
- [ ] Release notes and breaking changes reviewed.
- [ ] Lockfile updated consistently; no unrelated lockfile churn.
- [ ] No new install scripts or permissions without explicit review.
- [ ] Build, unit tests, migration replay/policy, lint ratchets, repository hygiene, insurance concurrency and E2E checks pass as applicable.
- [ ] npm audit and Gitleaks pass; any advisory exception is documented with an owner and expiry/review date.
- [ ] Relevant Edge Function or spreadsheet import/export smoke tests pass for manually maintained dependencies.
- [ ] Rollback/revert path is clear.

## 5. Exception policy

An ignored dependency or advisory must have:
- package and affected version;
- reason it cannot be updated now;
- exposure and compensating control;
- named owner;
- target remediation date or next review date.

Do not add indefinite Dependabot ignores merely to keep CI green. Major-version ignores already present for React, React DOM, React type packages and MUI should be revisited as a planned framework migration, not silently removed or left unreviewed forever.

## 6. Maintenance log

| Date | Scope reviewed | Findings / PRs | Reviewer | Follow-up |
|---|---|---|---|---|
| 10 Dec 2026 | Repository configuration, npm workspace policy, vendored xlsx and pinned Edge Function URL import policy | Existing weekly Dependabot and security workflow confirmed; manual review gaps documented here. No package was upgraded in this review. | Platform maturity review | Assign a named maintainer and perform the first package-by-package monthly sweep. |

## 7. References

- `.github/dependabot.yml`
- `.github/workflows/security-scan.yml`
- `package.json` and `package-lock.json`
- `apps/web/package.json`
- `supabase/functions/*/index.ts`
- [Operations runbook](OPERATIONS.md)

This policy documents the repository's maintenance process. It does not establish that every current dependency is vulnerability-free or supported; that requires a fresh package/advisory review and passing CI.
