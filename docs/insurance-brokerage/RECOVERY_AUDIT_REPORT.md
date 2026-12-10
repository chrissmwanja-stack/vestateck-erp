Executive conclusion
The tested archive restored successfully into an isolated PostgreSQL 17.6 Supabase-compatible container. Critical ACLs were preserved, the restored database passed the recorded structural and financial-integrity checks, and no invalid or not-ready indexes were found.

This is positive evidence that the ACL-preserving restore procedure works for this archive. It is not yet proof of complete disaster-recovery readiness or production recoverability. The archive was not accompanied by a source manifest or provenance evidence, the source database was not independently frozen and compared with the restored target, and behavioral tests using real authenticated JWT contexts were not performed.

Overall status: PARTIALLY VERIFIED — NOT YET DR-READY.
1. Safety and isolation
- The recovery database was created in a separate disposable Docker container with no host port exposure and no volume mounts.
- The original local Supabase database and PostgreSQL 19 instance were not modified.
- The restored target was vestaportal_restore_test.
- Restore used --single-transaction --exit-on-error --no-owner and did not use --no-privileges.
- The archive was copied to C:\Users\PC\AppData\Local\VestaPortal-RecoveryTest\local-supabase-source.dump (5,043,000 bytes).
- No production database was used for this drill.
2. Archive and restore evidence
The archive inspection reported:
- PostgreSQL custom-format archive, compressed.
- Dump produced by pg_dump 17.12 from PostgreSQL 17.6.
- 6,271 table-of-contents entries.
- Supabase platform and application schemas, including auth, storage, realtime, public, vault, and related platform schemas.
- Six relevant extension entries: pg_cron, btree_gist, supabase_vault, pg_stat_statements, pgcrypto, and uuid-ossp.
The restore command completed without a reported error. Post-restore inspection confirmed:
- PostgreSQL 17.6.
- 12 user schemas.
- 308 restored tables.
- Extensions present: btree_gist 1.7, pg_cron 1.6.4, pg_stat_statements 1.11, pgcrypto 1.3, supabase_vault 0.3.1, uuid-ossp 1.1, and plpgsql 1.0.
- Zero invalid indexes and zero indexes marked not-ready.
Limitation: There was no source manifest, source-side evidence JSON, or recorded original pg_dump command. Therefore this test establishes successful restoration and selected target properties, not byte-for-byte or complete source-to-target equivalence.
3. PR #85 — ACL preservation
The locally inspected PR #85 changes:
- Remove --no-privileges from backup and restore commands so GRANT/REVOKE and default ACLs are retained.
- Keep --no-owner to remap ownership in the restore environment.
- Restore atomically with --single-transaction --exit-on-error.
- Add five critical privilege assertions.
Those five assertions passed on the restored archive:
Assertion	Result
anon cannot execute public.accept_invitation_atomic(uuid)	PASS
authenticated cannot execute public.accept_invitation_atomic(uuid)	PASS
service_role can execute public.accept_invitation_atomic(uuid)	PASS
authenticated can select public.app_users	PASS
anon cannot select public.app_users	PASS


This directly addresses the earlier synthetic restore failure caused by omitting privileges. The earlier test had lost important ACLs; the ACL-preserving restore now retains the five critical grants/denials.

Source-control limitation: Local HEAD and cached origin/main were both 66a9d0ab598a6ab94296ff731e17e275ad9d944f. A fresh git fetch origin failed because GitHub DNS could not be resolved. The remote branch was therefore not independently refreshed during this audit.
4. Row-level security and tenant isolation
Recorded catalog inspection found:
- 248 public application tables.
- All 248 had RLS enabled.
- All 248 had at least one RLS policy.
- 279 RLS-enabled tables across the restored database.
- 28 RLS-enabled tables without policies were confined to platform schemas (auth, realtime, and storage), not the public application schema.
- No table had FORCE ROW LEVEL SECURITY.
The final consolidated policy-screen query returned 248 public-table rows. The output supplied for review contained the trailing portion of the result rather than the complete table. In the visible rows:
- RLS was enabled.
- Policy counts were non-zero.
- No broad-expression candidate was flagged.
- No policy lacking an obvious scope/ownership reference was flagged.
- Several tables had authenticated table-level write privileges but only SELECT policies. In those cases RLS should deny direct writes unless another applicable policy exists; the catalog screen is not a behavioral proof.
Examples of visible select-only tables with direct authenticated write privileges included stock_balances, stock_movements, support_team_members, support_teams, tenant_feature_flags, tenant_notes, tenants, ticket_categories, user_group_members, and user_groups. This pattern can be intentional where writes are performed through controlled RPCs or service-role workflows. It must not be mistaken for proof that the intended application workflows work.

Important RLS caveat: No table had FORCE ROW LEVEL SECURITY. Table owners and roles with BYPASSRLS can bypass RLS. The restored ownership was remapped to supabase_admin because of --no-owner, so owner behavior in this drill does not establish production owner parity.

Behavioral tests still required: Use real JWT claims and at least two synthetic tenants to verify cross-tenant SELECT/INSERT/UPDATE/DELETE denial, allowed tenant-scoped operations, service-role paths, and platform-admin/impersonation paths. Catalog policy inspection alone cannot prove those outcomes.
5. Security-definer helpers and impersonation
Selected helper functions were inspected. The following used SECURITY DEFINER with a fixed search_path of public, pg_temp:
- can_access_insurance()
- can_manage_insurance()
- get_my_tenant_id()
- is_finance_team_member()
- effective_user_id()
- platform_admin_bypass()
- has_module_role()
- related identity and impersonation helpers.
The inspected logic generally derives the effective tenant/user from authenticated identity, active tenant membership, module entitlements, staff roles, or an active impersonation session.

Impersonation safeguards observed:
- Platform-admin authorization is checked before starting impersonation.
- A reason is required and has a minimum length.
- The target user must belong to the selected tenant and cannot itself be a platform administrator.
- Existing active sessions for the same administrator are closed before a new session is created.
- Sessions expire after two hours.
- Start/end events are logged.
- History access has an MFA gate.
- The impersonation session table has RLS and a SELECT-own-session policy; no write policies were listed.
Hardening recommendation: The inspected MFA gate only requires an AAL2 session when a verified MFA factor already exists. Consider requiring platform administrators to enroll MFA and use AAL2 before sensitive platform operations and impersonation.

Limitation: No live authenticated JWT tests were run. The session-table write restrictions and platform-admin guards remain catalog/code-inspection findings, not behaviorally verified results.
6. Accounting and ledger integrity
The restored database contained:
- 3 posted journal entries.
- 0 unbalanced posted journals in the recorded base debit/credit check.
- 0 orphan journal lines.
- 0 cross-tenant journal lines.
The post_journal_entry(...) function was inspected:
- SECURITY DEFINER.
- Fixed search_path of pg_catalog, public, pg_temp.
- EXECUTE denied to anon and authenticated; granted to service_role.
- Validates tenant ID, non-empty JSON line array, GL account ownership by tenant, and accounting-period status.
- Uses ledger currency and FX/rate handling, including trigger-based validation.
The journal schema included:
- Journal status constrained to posted or void.
- Allowed source types including insurance-related posting types.
- Tenant foreign keys.
- Non-negative debit/credit constraints.
- Exactly one of debit or credit positive per line.
- Positive FX-rate constraints.
- A deferred constraint trigger named trg_check_journal_entry_balanced.
Authenticated users had table-level INSERT/UPDATE privileges on journal header and line tables, but the recorded RLS policy inspection showed SELECT policies only for those tables. RLS should block direct authenticated writes absent a matching write policy, but that denial was not tested with a real authenticated JWT.

Accounting conclusion: The inspected controls and restored data are encouraging, but posting workflow behavior, reversal/void handling, period-close enforcement, FX rounding, and direct-write denial still need behavioral tests. This report does not constitute finance sign-off or resolve the previously outstanding Uganda broker-fee VAT/WHT and commission-recognition decisions.
7. Outstanding disaster-recovery evidence
The following remain open before claiming full DR readiness:
1. Source-to-target manifest: Generate a manifest from a quiescent source and compare it with a fresh restore, including row counts, row hashes, sequence state, and financial invariants.
2. Full security parity: Compare table/function grants, default ACLs, ownership, RLS policies, role memberships, and relevant platform privileges against the source.
3. Behavioral authorization: Test two-tenant isolation, direct table-write denial, RPC authorization, service-role workflows, and impersonation with real JWT contexts.
4. Off-site backup retrieval: Retrieve an encrypted backup from its actual remote storage location and verify decryption and restore.
5. Storage recovery: Verify actual storage object bytes and metadata, not only database records.
6. Platform configuration: Verify project settings, secrets, auth/email configuration, Edge Functions, scheduled jobs, and external integrations can be recreated.
7. Measured RPO/RTO: Record actual recovery point and recovery time against approved business targets.
8. Independent review: Obtain a second-person review and approval of the recovery evidence.
8. Recommended close-out sequence
Keep the remaining work bounded:
1. Preserve this successful isolated restore as evidence; do not rerun it without a specific reason.
2. Schedule one controlled source-manifest versus fresh-restore comparison using a quiescent, explicitly disposable source.
3. Run one compact behavioral test suite for tenant isolation and critical accounting/impersonation operations.
4. Complete one off-site encrypted-backup retrieval and storage-object recovery drill.
5. Record measured RPO/RTO and obtain independent sign-off.
Do not run destructive recovery scripts against the production database. The local test-recovery-state.mjs script inserts synthetic tenant/account/journal data into its source database and is suitable only for a disposable, quiescent *_restore_test database.
Final status
Area	Status
Isolated archive restore	PASS
PostgreSQL/platform extension prerequisites	PASS for this drill
Critical ACL preservation (five assertions)	PASS
Restored index validity	PASS
Public application RLS coverage	PASS by catalog inspection
Tenant isolation under real JWTs	NOT TESTED
Security-definer and impersonation behavior	PARTIALLY REVIEWED; NOT BEHAVIORALLY TESTED
Selected ledger integrity checks	PASS
Full accounting workflow and finance sign-off	OPEN
Source-to-target equivalence	NOT ESTABLISHED
Off-site encrypted backup and storage recovery	NOT TESTED
Measured RPO/RTO and independent sign-off	OPEN


Bottom line: PR #85's ACL-preserving restore behavior is supported by a successful isolated restore and the five critical ACL checks. The archive restored cleanly and selected ledger invariants passed. VestaPortal should still be described as having a successfully tested local restore path, not a fully proven disaster-recovery capability, until the remaining source-parity, behavioral, off-site, storage, and RPO/RTO evidence is collected.

## 10 December 2026 source-control reconciliation

This report's restore observations and catalog results remain a record of the isolated recovery exercise described above. Its earlier source-control limitation (local HEAD and cached `origin/main` at `66a9d0ab`, with a failed local fetch) is historical and is superseded for repository review by the following remote check:

- Remote `main` was independently inspected at `e836b4ffdab79b39d1a7c8e8eb85e29ced63fdbe` (10 December 2026).
- The latest commit is `docs: add recovery and security audit report`; the change from the previously audited `66a9d0ab` baseline is the addition of this report. No application code or database migration changed in that latest commit.
- The remote check does **not** mean the Windows working copy was fetched or updated. The earlier local DNS failure remains relevant to local operations.

No new restore, build, SQL suite, JWT authorization test, off-site backup retrieval, or production check was performed as part of this source-control reconciliation. The recovery conclusion therefore remains **PARTIALLY VERIFIED — NOT YET DR-READY**. E6 remains open until the source/security parity, behavioral authorization, off-site backup and storage recovery, configuration reconstruction, measured RPO/RTO, staging workflow and independent review evidence is completed.
