# Platform maturity close-out

**Priority:** 3 — Medium  
**Baseline:** `main` at `e836b4ffdab79b39d1a7c8e8eb85e29ced63fdbe` (10 December 2026)  
**Working branch:** `chore/platform-maturity-closeout`  
**Purpose:** close the five platform-maturity workstreams with repository evidence. This tracker is not a production-readiness or insurance-accounting sign-off.

## Closure rules

An item is closed only when:
1. The relevant implementation or documentation change is merged.
2. Its defined automated checks pass, and manual/operational checks have evidence recorded where required.
3. The operational references agree with the code and tests.
4. Any external dependency (owner decision, accountant, compliance adviser, infrastructure access) is either completed or explicitly retained as a blocker.

Do not mark a feature complete merely because a screen, migration, or test file exists. Distinguish written tests from executed tests and CI evidence from local or production evidence.

## Workstream register

| ID | Workstream | Baseline assessment | Closure evidence required | Status |
|---|---|---|---|---|
| PM-1 | Reconcile documentation with latest main | Several operational documents still cite older commits. The recovery report contains a historical source-control note from the earlier local audit. | Current-head evidence and dates reconciled; historical audit facts retained but clearly labelled; README/docs index and insurance status/acceptance references agree. | In progress |
| PM-2 | Module registry and industry-template extensibility | Registry, dynamic template records, admin UI, and registry tests already exist. `invite-user` reads active tenant-entitled module keys from the registry; `create-tenant` reads active templates. The UI validates navigation keys against registry fixtures and warns in development. `depends_on` is metadata only and is explicitly not enforced; new executable modules still require code/routes and migrations. An extension guide now documents the boundary and additive apply behavior. | Trace remaining module-key sources; decide whether dependency enforcement is needed before any non-empty dependency is configured; run registry/template tests and type/build checks. | Implementation largely present; verification pending |
| PM-3 | Insurance reporting scenarios | Report batches 1–4 and further reports exist. A prioritized matrix maps the documented gaps to assertions and existing tests. The batch-1 SQL regression now includes a policy-reversal production tie-out scenario. | Add the remaining high-value regression cases; tie report totals to ledgers/subledgers; record executed CI evidence. Resolve DR-47/DR-49 product gaps before testing unapproved behavior. Keep accountant/legal acceptance separate. | In progress; first scenario added, execution pending |
| PM-4 | Monitoring and recovery documentation | Operations runbook covers monitoring signals, backups and incident response, but external uptime, log and Edge Function alerts are not evidenced as configured. A monitoring activation register now lists required proof. Recovery is partially verified; full security parity, behavioral authorization, off-site restore, storage/configuration recovery and measured RPO/RTO remain open. | Named operational owners and real endpoints; alert delivery tested; current backup/restore evidence; explicit recovery exclusions and RPO/RTO targets approved by owner; staging recovery exercise and independent review. | Activation plan documented; operational proof open |
| PM-5 | Dependency updates and maintenance | Weekly Dependabot PRs are configured for npm and GitHub Actions. Vendor xlsx tarball and Deno URL imports are explicitly outside Dependabot coverage. A maintenance policy now defines weekly, monthly and quarterly reviews, PR checks and exception records. | Assign a named maintainer; complete the first package-by-package advisory review; demonstrate that exceptions are triaged and manual updates are tested. | Process documented; operational adoption open |

## Baseline evidence

- Current repository head: [e836b4f](https://github.com/chrissmwanja-stack/vestateck-erp/commit/e836b4ffdab79b39d1a7c8e8eb85e29ced63fdbe).
- Module/template architecture: [Phase 0 coupling audit](../PHASE0_COUPLING_AUDIT.md), [platform module registry test](../supabase/tests/test_platform_modules_registry.sql), [industry template admin](../apps/web/src/features/admin/IndustryTemplatesAdmin.tsx).
- Insurance reporting: [implementation status](insurance-brokerage/INSURANCE_IMPLEMENTATION_STATUS.md), [acceptance plan](insurance-brokerage/INSURANCE_ACCEPTANCE_PLAN.md), [decisions register](insurance-brokerage/INSURANCE_DECISIONS_REGISTER.md).
- Operations and recovery: [operations runbook](OPERATIONS.md), [recovery audit](insurance-brokerage/RECOVERY_AUDIT_REPORT.md), [recovery-state verification](insurance-brokerage/RECOVERY_STATE_VERIFICATION.md).
- Dependency maintenance: [Dependabot configuration](../.github/dependabot.yml), [documentation index](README.md).

## Execution sequence

1. PM-1 documentation reconciliation — keep the audit trail accurate before changing architecture or behavior.
2. PM-2 module registry/template review — map the remaining dynamic and static seams, then implement only demonstrated gaps.
3. PM-3 reporting scenario matrix — prioritize scenarios with financial impact and as-at/cancellation/reversal behavior.
4. PM-4 operational monitoring and recovery — distinguish repository configuration from monitors and recovery procedures actually exercised.
5. PM-5 dependency maintenance — close gaps in automated coverage and define a review/exception policy.

## Verification log

| Date | Workstream | Change / evidence | Result |
|---|---|---|---|
| 10 Dec 2026 | Baseline | Remote repository reviewed at `e836b4f`; current-head CI workflow results recorded in the close-out work notes. | Baseline established; no local clone/build/test is claimed. |
| 10 Dec 2026 | PM-2 | Confirmed registry migration/test, registry-backed invite validation, active-template validation in tenant creation, navigation-key validation tests, and generated `platform_modules` table types. Removed the stale generated-types workaround from `useModuleRegistry.ts` on this branch. Added `INDUSTRY_TEMPLATE_EXTENSION.md` to document current item kinds, first-time seed vs additive apply, and the non-enforced `depends_on` field. | Code change awaits PR CI. `depends_on` remains unenforced by design; do not treat it as an enforced dependency graph. |
| 10 Dec 2026 | PM-3 | Added `insurance-brokerage/REPORT_SCENARIO_MATRIX.md`, mapping the documented batch 1–4, statutory-charge, insurer-performance and dashboard gaps to priorities, expected assertions and existing test files. Added a policy-reversal production tie-out scenario to `test_ins_reports_batch1.sql`. | Test has not yet been executed; PR CI/local fresh-stack verification is required before treating the scenario as closed. |
| 10 Dec 2026 | PM-5 | Added `DEPENDENCY_MAINTENANCE.md` based on the current Dependabot and security-scan configuration. It explicitly covers the vendored xlsx tarball and pinned Deno URL imports outside Dependabot. | Policy documented; named owner, current package-by-package review and triage evidence remain open. No dependency was upgraded. |
| 10 Dec 2026 | PM-4 | Added a monitoring activation register to `OPERATIONS.md`, separating code-level logging/workflow support from configured external alerts and listing the evidence needed for each signal. | No provider accounts, monitor endpoints, recipients or test alerts were configured from this repository-only review. Recovery E6 remains open. |

## Explicit exclusions

This close-out does not approve insurance accounting, tax or regulatory treatments; close the insurance acceptance-plan professional/UAT gates; certify production RLS behavior; or declare full disaster-recovery readiness. Those require their own named reviewers and evidence.
