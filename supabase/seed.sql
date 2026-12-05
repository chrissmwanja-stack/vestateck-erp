-- Canonical local/dev test roster for the Test Construction Co tenant
-- (00000000-0000-0000-0000-000000000001).
--
-- *** LOCAL ONLY. NEVER apply this file to the linked/remote project ***
-- (`supabase db reset --linked`, or hand-running this against production
-- via psql/Studio). The password below is public (this repo is public),
-- and once a real tenant's data lives in this project, seeding these
-- accounts there hands out live logins. `supabase db reset` without
-- `--linked` only touches your local Postgres container -- that's the
-- only safe way to run this file.
--
-- Runs automatically after migrations on `supabase db reset`. Idempotent:
-- every insert is `on conflict do nothing` (or an equivalent existence
-- check), so it is safe to run against a database that already has some
-- or all of this roster.
--
-- Per Foundation Playbook Phase 0: this file is the target for *all new*
-- demo/seed data from now on. Nothing here should ever be duplicated into
-- a migration again (see MIGRATION_POLICY.md, rule 2).
--
-- Passwords: every account below is seeded with a random, unusable password.
-- Nothing here is a usable credential. To log in locally or in e2e, set a
-- throwaway password afterwards with scripts/set-local-test-password.ps1
-- (Windows) or scripts/set-local-test-password.sh (CI / bash).
--
-- Every auth.users insert below explicitly sets email_change,
-- email_change_token_new, email_change_token_current, phone_change,
-- phone_change_token, and reauthentication_token to '' (alongside the
-- pre-existing confirmation_token/recovery_token). GoTrue's Go code scans
-- these columns as non-nullable strings; leaving them at their actual
-- Postgres default (NULL) makes every login for a hand-seeded user fail
-- with a 500 ("error finding user: sql: Scan error ... converting NULL
-- to string is unsupported"), even though the user row itself looks
-- completely normal in the DB. This never surfaced before because
-- nothing exercised real GoTrue login end-to-end until the Playwright
-- e2e specs (everything else mocks supabase-js).
--
-- *** Why this file now creates the tenant/departments/workflow_stages
-- itself, instead of assuming they already exist ***
--
-- All of the following used to exist as migrations, but every one of
-- them ended up in supabase/migrations_archive/ (excluded from fresh
-- replay) rather than supabase/migrations/ -- either because they
-- predated the Aug 19, 2026 migration squash and their content never
-- made it into the squashed baseline (0001_init_core_schema.sql,
-- 20260815075105_tenant_module_entitlements.sql), or because the row
-- they inserted was created directly in the live project's Auth panel
-- and never captured by any migration at all
-- (20260806143936_seed_it_hr_test_auth_users.sql). The practical effect
-- was the same either way: on a truly fresh replay (CI's
-- db-shadow-replay job, local `supabase db reset`, or `create_branch`),
-- NONE of this existed -- not just the tenant itself, but every
-- department, workflow stage, module entitlement, and test account
-- below. seed.sql's own tenant-creation logic used to just check
-- `if not exists (select 1 from tenants where id = ...) then raise
-- notice ... return;` -- so the whole file quietly no-op'd on every
-- fresh replay, visible only as an easy-to-miss NOTICE in the log.
-- 9 of the (now) 11 documented test accounts were never actually
-- reachable in CI or on a fresh local reset until this fix.
--
-- IDs throughout are pinned to what is (or, for pmo@test.local and
-- machine.ops@test.local, newly assigned here since the original
-- migration used gen_random_uuid() and pinned nothing) live on the dev
-- project today, matching the existing pattern -- see the 20260730143728
-- migration's note on why pinned IDs matter for replay reproducibility,
-- in case anything is added later that references them.
--
-- Note on the workflow_stages names/flags below: the canonical tenant
-- does not currently exist on the live/linked project either, so there
-- was nothing to snapshot and cross-check this against directly.
-- 20260731124853_realign_workflow_stages_to_target_flow.sql (the last
-- migration found in the archive that touches these specific stage
-- IDs) is applied on top of the original 0001 shape below, but earlier
-- archived migrations were not individually re-traced beyond that --
-- if the live/intended workflow shape has moved further since, this
-- will need a follow-up correction.

-- ============================================================================
-- 1. Tenant, departments, and the procurement approval-chain workflow
--    stages. Ported verbatim (same pinned IDs) from the archived
--    0001_init_core_schema.sql, which is exactly what a fresh replay
--    was missing.
-- ============================================================================
insert into tenants (id, name, industry_template, created_at) values
  ('00000000-0000-0000-0000-000000000001', 'Test Construction Co', 'construction', '2026-07-30 11:30:48.602762+00')
on conflict (id) do nothing;

-- trg_set_department_defaults (BEFORE INSERT) unconditionally overwrites
-- NEW.tenant_id via get_my_tenant_id() and raises 'could not determine
-- tenant_id for current user' if that resolves to null -- and at this
-- point in the file no app_users row exists for ANY user in this tenant
-- yet (the tenant itself was only just created above), so there is no
-- auth context to impersonate our way out of, unlike organizations/
-- cost_centers below where a real tenant member already exists by the
-- time those fixtures run. Disable the trigger for this one insert only;
-- the explicit tenant_id values above are exactly what it would have
-- set anyway.
alter table departments disable trigger trg_set_department_defaults;

insert into departments (id, tenant_id, name, created_at) values
  ('00000000-0000-0000-0000-000000000010', '00000000-0000-0000-0000-000000000001', 'Cost Control', '2026-07-30 11:30:48.602762+00'),
  ('00000000-0000-0000-0000-000000000011', '00000000-0000-0000-0000-000000000001', 'Procurement & Logistics', '2026-07-30 11:30:48.602762+00'),
  ('00000000-0000-0000-0000-000000000012', '00000000-0000-0000-0000-000000000001', 'Finance & Financial Reporting', '2026-07-30 11:30:48.602762+00'),
  ('00000000-0000-0000-0000-000000000013', '00000000-0000-0000-0000-000000000001', 'Project Management Office', '2026-07-30 11:30:48.602762+00'),
  ('00000000-0000-0000-0000-000000000014', '00000000-0000-0000-0000-000000000001', 'IT Support', '2026-07-30 11:30:48.602762+00'),
  ('00000000-0000-0000-0000-000000000015', '00000000-0000-0000-0000-000000000001', 'Human Resources', '2026-07-30 11:30:48.602762+00')
on conflict (id) do nothing;

alter table departments enable trigger trg_set_department_defaults;

-- Workflow stages, original shape. next_stage_low_id/next_stage_high_id are
-- backfilled via UPDATE afterward, same as the original, purely to
-- sidestep self-referencing forward-reference ordering.
insert into workflow_stages (id, tenant_id, name, sequence_order, approver_role, threshold_amount, created_at) values
  ('00000000-0000-0000-0000-000000000030', '00000000-0000-0000-0000-000000000001', 'Cost Control Engineer', 1, 'Cost Control Engineer', null, '2026-07-30 11:30:48.602762+00'),
  ('00000000-0000-0000-0000-000000000031', '00000000-0000-0000-0000-000000000001', 'Cost Control Manager', 2, 'Cost Control Manager', null, '2026-07-30 11:30:48.602762+00'),
  ('00000000-0000-0000-0000-000000000032', '00000000-0000-0000-0000-000000000001', 'Procurement: Offer Entry', 3, 'Procurement/Logistics Expert', null, '2026-07-30 11:30:48.602762+00'),
  ('00000000-0000-0000-0000-000000000033', '00000000-0000-0000-0000-000000000001', 'Control Chief/Manager', 4, 'Procurement & Logistics Chief', 5000000.00, '2026-07-30 11:30:48.602762+00'),
  ('00000000-0000-0000-0000-000000000034', '00000000-0000-0000-0000-000000000001', 'Finance', 5, 'Finance Officer', null, '2026-07-30 11:30:48.602762+00'),
  ('00000000-0000-0000-0000-000000000035', '00000000-0000-0000-0000-000000000001', 'Project Manager', 6, 'Project Manager', null, '2026-07-30 11:30:48.602762+00'),
  ('00000000-0000-0000-0000-000000000036', '00000000-0000-0000-0000-000000000001', 'Deputy General Manager', 7, 'Deputy General Manager', null, '2026-07-30 11:30:48.602762+00')
on conflict (id) do nothing;

update workflow_stages set next_stage_low_id = '00000000-0000-0000-0000-000000000031' where id = '00000000-0000-0000-0000-000000000030';
update workflow_stages set next_stage_low_id = '00000000-0000-0000-0000-000000000032' where id = '00000000-0000-0000-0000-000000000031';
update workflow_stages set next_stage_low_id = '00000000-0000-0000-0000-000000000033' where id = '00000000-0000-0000-0000-000000000032';
update workflow_stages set next_stage_low_id = '00000000-0000-0000-0000-000000000034', next_stage_high_id = '00000000-0000-0000-0000-000000000035' where id = '00000000-0000-0000-0000-000000000033';
update workflow_stages set next_stage_low_id = '00000000-0000-0000-0000-000000000036' where id = '00000000-0000-0000-0000-000000000035';
update workflow_stages set next_stage_low_id = '00000000-0000-0000-0000-000000000034' where id = '00000000-0000-0000-0000-000000000036';

-- Post-creation realignment, ported from the archived
-- 20260731124853_realign_workflow_stages_to_target_flow.sql: two of
-- the seven stages were renamed and re-flagged after the original
-- 0001 creation, and this is the last such change found in the
-- archive that touches these specific stage IDs. Applied as an
-- UPDATE (matching how the original migration did it) rather than
-- folded into the INSERT above, so the provenance of each change
-- stays traceable to its source migration.
update workflow_stages set name = 'Budget Controller', blocks_offer_submitter_approval = true
where id = '00000000-0000-0000-0000-000000000033'; -- was "Control Chief/Manager"
update workflow_stages set name = 'General Manager'
where id = '00000000-0000-0000-0000-000000000036'; -- was "Deputy General Manager"
update workflow_stages set is_finance_terminal_stage = true
where id = '00000000-0000-0000-0000-000000000034'; -- Finance
-- Offer-flow behavior flags. Both default to false and both are load-bearing:
-- requires_offer_entry (...032) gates the /offers/entry queue filter and the
-- request_offers insert RLS; requires_offer_selection (...033) gates whether
-- OfferApprovalPO.tsx's winner-picker radio group renders at all -- without
-- it the Chief's approval dialog never shows offers to choose between.
update workflow_stages set requires_offer_entry = true
where id = '00000000-0000-0000-0000-000000000032'; -- Procurement: Offer Entry
update workflow_stages set requires_offer_selection = true
where id = '00000000-0000-0000-0000-000000000033'; -- Budget Controller

-- Module entitlements. Ported from the archived
-- 20260815075105_tenant_module_entitlements.sql's "every existing
-- tenant keeps full access to every module it already effectively
-- had" backfill -- scoped here to just this one tenant, since that
-- backfill (like everything else in this file) never runs on a fresh
-- replay. Needed for has_module_role() to grant access to the
-- non-platform-admin module accounts below (hr@test.local,
-- pmo@test.local, machine.ops@test.local).
insert into tenant_modules (tenant_id, module)
select '00000000-0000-0000-0000-000000000001', m.module
from (values ('hr'), ('legal'), ('bd'), ('it'), ('pmo'),
             ('machine_operation'), ('sustainability'), ('procurement')) as m(module)
on conflict (tenant_id, module) do nothing;

-- Finance/procurement lookup data: organizations, cost centers, a vendor
-- account, PAYE/NSSF statutory rates, and demo catalog materials. These
-- used to be referenced by a comment above ("cost_centers below
-- where a real tenant member already exists") that implied fixtures for
-- them existed in this file -- they never actually landed, so every
-- Autocomplete backed by these three tables (Supplier Invoice,
-- Request Submission, etc.) has been silently empty on a fresh replay.
-- These inserts run before the seeded app_users rows exist. Their default
-- triggers derive tenant_id from auth.uid(), so preserve the explicit seed
-- tenant while loading this bootstrap data.
alter table organizations disable trigger trg_set_organization_defaults;
alter table cost_centers disable trigger trg_set_cost_center_defaults;

insert into organizations (id, tenant_id, company_code, site_name) values
  ('00000000-0000-0000-0000-000000000040', '00000000-0000-0000-0000-000000000001', 'HQ', 'Head Office')
on conflict (id) do nothing;

insert into cost_centers (id, tenant_id, name, project_code, budget_amount) values
  ('00000000-0000-0000-0000-000000000041', '00000000-0000-0000-0000-000000000001', 'Head Office', 'HQ-001', 50000000.00),
  ('00000000-0000-0000-0000-000000000042', '00000000-0000-0000-0000-000000000001', 'Site A', 'STA-001', 20000000.00)
on conflict (id) do nothing;

alter table organizations enable trigger trg_set_organization_defaults;
alter table cost_centers enable trigger trg_set_cost_center_defaults;

insert into accounts (id, tenant_id, account_code, name, account_type, is_active) values
  ('00000000-0000-0000-0000-000000000043', '00000000-0000-0000-0000-000000000001', 'VEND-001', 'Test Vendor Ltd', 'vendor', true)
on conflict (id) do nothing;

-- PAYE/NSSF rate table for the demo tenant, so payroll generation
-- computes real statutory deductions instead of zeros. Same 4-band
-- PAYE schedule seed_statutory_rate_table() ships and the payroll
-- SQL tests use (see test_payroll_generation.sql / test_statutory_
-- deductions.sql headers: reasonable for test fixtures, unconfirmed
-- against URA). statutory_rate_tables has no unique constraint, so
-- idempotency is delete-then-insert scoped to this tenant + date.
-- Effective current_date - 60 keeps the rows in force for any run
-- period from the current month on (generate_payroll_items computes
-- deductions as of current_date).
delete from statutory_rate_tables
where tenant_id = '00000000-0000-0000-0000-000000000001'
  and effective_date = current_date - 60;

insert into statutory_rate_tables (tenant_id, rate_type, effective_date, band_order, lower_bound, upper_bound, rate, base_tax) values
  ('00000000-0000-0000-0000-000000000001', 'paye', current_date - 60, 1, 0, 335000, 0, 0),
  ('00000000-0000-0000-0000-000000000001', 'paye', current_date - 60, 2, 335000, 410000, 10, 0),
  ('00000000-0000-0000-0000-000000000001', 'paye', current_date - 60, 3, 410000, 10000000, 20, 7500),
  ('00000000-0000-0000-0000-000000000001', 'paye', current_date - 60, 4, 10000000, null, 30, 1927500),
  ('00000000-0000-0000-0000-000000000001', 'nssf_employee', current_date - 60, 1, 0, null, 5, 0),
  ('00000000-0000-0000-0000-000000000001', 'nssf_employer', current_date - 60, 1, 0, null, 10, 0);

-- A few demo catalog materials for the Test Construction Co tenant, so
-- the procurement request form's "Type or pick from catalog"
-- freeSolo picker has real suggestions (and MaterialCatalogAdmin has
-- rows to show). material_catalog carries no BEFORE INSERT trigger --
-- the client resolves tenant_id itself (see
-- 20260822120000_material_catalog_insert_policy.sql) -- so these
-- inserts are safe under the seed's postgres role. material_type_id /
-- material_group_id stay NULL; the join in the request form tolerates
-- that.
insert into material_catalog (id, tenant_id, name, code, unit, is_active) values
  ('00000000-0000-0000-0000-000000000044', '00000000-0000-0000-0000-000000000001', 'Portland Cement (50kg bag)', 'MAT-CEM-001', 'Bag', true),
  ('00000000-0000-0000-0000-000000000045', '00000000-0000-0000-0000-000000000001', 'Reinforcing Steel Bar 12mm (per m)', 'MAT-STL-012', 'm', true),
  ('00000000-0000-0000-0000-000000000046', '00000000-0000-0000-0000-000000000001', 'River Sand (per trip)', 'MAT-SND-001', 'Trip', true)
on conflict (id) do nothing;

-- ============================================================================
-- 2. The other 9 documented test accounts. Ported from the archived
--    migrations named in the header above -- same pinned IDs (or,
--    for pmo/machine.ops, newly pinned here) and same
--    auth.users/app_users/approval_assignments|staff_roles pattern.
-- ============================================================================
do $$
declare
  v_tenant_id uuid := '00000000-0000-0000-0000-000000000001';
  v_cost_control_user_id uuid := 'b93bd287-c359-44cc-a7a6-2dd1578b06ee';
  v_finance_user_id uuid := 'ed9cd87d-7649-486c-958b-36114271a0b2';
  v_procurement_user_id uuid := '6cb314bb-c39e-40e2-aca9-446e12a1795f';
  v_cce_user_id uuid := '833c98a7-31fc-4636-8f47-ed9b7cfbd52b';
  v_proc_offer_user_id uuid := '691b759e-6355-4736-b5da-525836ab2bd8';
  v_it_user_id uuid := 'c50dcbbf-78af-4582-b215-499f83ea47f0';
  v_hr_user_id uuid := '53665127-5662-442b-bf63-92e930ff40ef';
  v_pmo_user_id uuid := '87b890d6-27b7-4ca9-9a96-41906881037d';
  v_machine_user_id uuid := 'b98b4fe4-2a3e-49ec-8e71-7704c9eef640';
  v_emp1 uuid;
  v_emp2 uuid;
begin
  -- Cost Control Manager, Finance Officer, Procurement & Logistics Chief
  -- (the three original test accounts).
  if not exists (select 1 from auth.users where id = v_cost_control_user_id) then
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at, confirmation_token, recovery_token,
      email_change, email_change_token_new, email_change_token_current,
      phone_change, phone_change_token, reauthentication_token
    ) values
    ('00000000-0000-0000-0000-000000000000', v_cost_control_user_id, 'authenticated', 'authenticated',
     'cost.control@test.local', extensions.crypt(gen_random_uuid()::text, extensions.gen_salt('bf')),
     '2026-07-30 11:30:48.602762+00', '{"provider":"email","providers":["email"]}', '{}',
     '2026-07-30 11:30:48.602762+00', '2026-07-30 11:30:48.602762+00', '', '', '', '', '', '', '', ''),
    ('00000000-0000-0000-0000-000000000000', v_finance_user_id, 'authenticated', 'authenticated',
     'finance@test.local', extensions.crypt(gen_random_uuid()::text, extensions.gen_salt('bf')),
     '2026-07-30 11:30:48.602762+00', '{"provider":"email","providers":["email"]}', '{}',
     '2026-07-30 11:30:48.602762+00', '2026-07-30 11:30:48.602762+00', '', '', '', '', '', '', '', ''),
    ('00000000-0000-0000-0000-000000000000', v_procurement_user_id, 'authenticated', 'authenticated',
     'procurement@test.local', extensions.crypt(gen_random_uuid()::text, extensions.gen_salt('bf')),
     '2026-07-30 11:30:48.602762+00', '{"provider":"email","providers":["email"]}', '{}',
     '2026-07-30 11:30:48.602762+00', '2026-07-30 11:30:48.602762+00', '', '', '', '', '', '', '', '');
  end if;

  insert into app_users (id, tenant_id, department_id, name, email, role_title, created_at) values
    (v_cost_control_user_id, v_tenant_id, '00000000-0000-0000-0000-000000000010', 'Test Cost Controller', 'cost.control@test.local', 'Cost Control Manager', '2026-07-30 11:30:48.602762+00'),
    (v_finance_user_id, v_tenant_id, '00000000-0000-0000-0000-000000000012', 'Test Finance Officer', 'finance@test.local', 'Finance Officer', '2026-07-30 11:30:48.602762+00'),
    (v_procurement_user_id, v_tenant_id, '00000000-0000-0000-0000-000000000011', 'Test Procurement Lead', 'procurement@test.local', 'Procurement & Logistics Chief', '2026-07-30 11:30:48.602762+00')
  on conflict (id) do nothing;

  -- finance@test.local must be a finance team member, not just an
  -- app_user with a Finance role_title: the accounts/organizations/
  -- statutory_rate_tables RLS SELECT policies (and the finance write
  -- policies) all key off is_finance_team_member(), the same
  -- membership-table pattern as hr_team_members below. Without this
  -- row, finance@test.local sees an EMPTY accounts/organizations
  -- dropdown on the supplier-invoice screen even though the fixture
  -- rows above exist -- exactly what the e2e finance spec hits.
  insert into finance_team_members (tenant_id, user_id, role)
  values (v_tenant_id, v_finance_user_id, 'finance')
  on conflict (tenant_id, user_id, role) do nothing;

  -- procurement@test.local (Test Procurement Lead, "Procurement & Logistics
  -- Chief") had no assignment on the Budget Controller stage (...033) at
  -- all -- every other stage in this seed has one, this one was just
  -- missing. Without it, no user can act on that stage regardless of the
  -- requires_offer_selection flag above.
  insert into approval_assignments (tenant_id, user_id, workflow_stage_id, scope_type, threshold_max, created_at) values
    (v_tenant_id, v_cost_control_user_id, '00000000-0000-0000-0000-000000000031', 'global', null, '2026-07-30 11:30:48.602762+00'),
    (v_tenant_id, v_finance_user_id, '00000000-0000-0000-0000-000000000034', 'global', null, '2026-07-30 11:30:48.602762+00'),
    (v_tenant_id, v_procurement_user_id, '00000000-0000-0000-0000-000000000033', 'global', null, '2026-07-30 11:30:48.602762+00')
  on conflict (tenant_id, user_id, workflow_stage_id) do nothing;

  -- Cost Control Engineer and Procurement: Offer Entry (the stage-gap
  -- accounts -- without these, nothing could move past workflow stage 1).
  if not exists (select 1 from auth.users where id = v_cce_user_id) then
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at, confirmation_token, recovery_token,
      email_change, email_change_token_new, email_change_token_current,
      phone_change, phone_change_token, reauthentication_token
    ) values (
      '00000000-0000-0000-0000-000000000000', v_cce_user_id, 'authenticated', 'authenticated',
      'cce@test.local', extensions.crypt(gen_random_uuid()::text, extensions.gen_salt('bf')),
      '2026-07-30 15:03:09.838892+00', '{"provider":"email","providers":["email"]}', '{}',
      '2026-07-30 15:03:09.838892+00', '2026-07-30 15:03:09.838892+00', '', '', '', '', '', '', '', ''
    );
  end if;

  insert into app_users (id, tenant_id, department_id, name, email, role_title, created_at)
  values (
    v_cce_user_id, v_tenant_id, '00000000-0000-0000-0000-000000000010',
    'Test Cost Control Engineer', 'cce@test.local', 'Cost Control Engineer', '2026-07-30 15:03:09.838892+00'
  )
  on conflict (id) do nothing;

  insert into approval_assignments (tenant_id, user_id, workflow_stage_id, scope_type, threshold_max)
  values (v_tenant_id, v_cce_user_id, '00000000-0000-0000-0000-000000000030', 'global', null)
  on conflict (tenant_id, user_id, workflow_stage_id) do nothing;

  if not exists (select 1 from auth.users where id = v_proc_offer_user_id) then
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at, confirmation_token, recovery_token,
      email_change, email_change_token_new, email_change_token_current,
      phone_change, phone_change_token, reauthentication_token
    ) values (
      '00000000-0000-0000-0000-000000000000', v_proc_offer_user_id, 'authenticated', 'authenticated',
      'procurement.offer@test.local', extensions.crypt(gen_random_uuid()::text, extensions.gen_salt('bf')),
      '2026-07-30 15:03:09.838892+00', '{"provider":"email","providers":["email"]}', '{}',
      '2026-07-30 15:03:09.838892+00', '2026-07-30 15:03:09.838892+00', '', '', '', '', '', '', '', ''
    );
  end if;

  insert into app_users (id, tenant_id, department_id, name, email, role_title, created_at)
  values (
    v_proc_offer_user_id, v_tenant_id, '00000000-0000-0000-0000-000000000011',
    'Test Procurement Offer Entry', 'procurement.offer@test.local', 'Procurement/Logistics Expert', '2026-07-30 15:03:09.838892+00'
  )
  on conflict (id) do nothing;

  insert into approval_assignments (tenant_id, user_id, workflow_stage_id, scope_type, threshold_max)
  values (v_tenant_id, v_proc_offer_user_id, '00000000-0000-0000-0000-000000000032', 'global', null)
  on conflict (tenant_id, user_id, workflow_stage_id) do nothing;

  -- IT Manager (platform admin) and HR Manager (hr module admin --
  -- final state after the manager-to-admin upgrade the archived
  -- migrations applied in two steps; seeded directly at that end state
  -- here since this file only needs to reproduce the outcome, not the
  -- history).
  if not exists (select 1 from auth.users where id = v_it_user_id) then
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at, confirmation_token, recovery_token,
      email_change, email_change_token_new, email_change_token_current,
      phone_change, phone_change_token, reauthentication_token
    ) values
    ('00000000-0000-0000-0000-000000000000', v_it_user_id, 'authenticated', 'authenticated',
     'it@test.local', extensions.crypt(gen_random_uuid()::text, extensions.gen_salt('bf')),
     '2026-08-06 14:39:37.733784+00', '{"provider":"email","providers":["email"]}', '{}',
     '2026-08-06 14:39:37.733784+00', '2026-08-06 14:39:37.733784+00', '', '', '', '', '', '', '', ''),
    ('00000000-0000-0000-0000-000000000000', v_hr_user_id, 'authenticated', 'authenticated',
     'hr@test.local', extensions.crypt(gen_random_uuid()::text, extensions.gen_salt('bf')),
     '2026-08-06 14:39:37.733784+00', '{"provider":"email","providers":["email"]}', '{}',
     '2026-08-06 14:39:37.733784+00', '2026-08-06 14:39:37.733784+00', '', '', '', '', '', '', '', '');
  end if;

  insert into app_users (id, tenant_id, department_id, name, email, role_title)
  values
    (v_it_user_id, v_tenant_id, '00000000-0000-0000-0000-000000000014', 'Test IT Manager', 'it@test.local', 'IT Manager'),
    (v_hr_user_id, v_tenant_id, '00000000-0000-0000-0000-000000000015', 'Test HR Manager', 'hr@test.local', 'HR Manager')
  on conflict (id) do update set
    department_id = excluded.department_id,
    role_title = excluded.role_title;

  -- app_users_single_platform_admin is a partial unique index allowing
  -- at most ONE true row across the whole table (all tenants), not just
  -- this one -- so unconditionally setting it@test.local's is_platform_admin
  -- to true (as the insert above used to) raises a duplicate-key error
  -- the moment any other row already holds that flag: a branch cloned
  -- from data that already has a real platform admin, or simply re-running
  -- this file after it already succeeded once. Grant it here only if no
  -- *other* row currently holds the flag, and skip quietly otherwise --
  -- seed.sql needs to be safe to run against varying starting states, not
  -- just a truly empty database.
  update app_users
  set is_platform_admin = true
  where id = v_it_user_id
    and not exists (select 1 from app_users where is_platform_admin = true and id != v_it_user_id);

  insert into staff_roles (tenant_id, user_id, module, role)
  values (v_tenant_id, v_hr_user_id, 'hr', 'admin')
  on conflict (tenant_id, user_id, module) do nothing;

  -- Procurement module membership for the four accounts in the
  -- procurement workflow. /offers/entry and /offers/approval-po sit
  -- behind RequireModule module="procurement", which checks
  -- has_module_role() -> staff_roles (NOT approval_assignments -- those
  -- only grant the right to act on a workflow stage). Without these
  -- rows the offer-entry and offer-approval screens render "Not
  -- available to you" for the seeded accounts and the procurement e2e
  -- flow can never reach them. The first two are load-bearing for the
  -- e2e flow (offer entry + Budget Controller approval); the Cost
  -- Control pair is added so the full roster is consistent.
  insert into staff_roles (tenant_id, user_id, module, role)
  values
    (v_tenant_id, v_proc_offer_user_id, 'procurement', 'member'),
    (v_tenant_id, v_procurement_user_id, 'procurement', 'manager'),
    (v_tenant_id, v_cce_user_id, 'procurement', 'member'),
    (v_tenant_id, v_cost_control_user_id, 'procurement', 'member')
  on conflict (tenant_id, user_id, module) do nothing;

  -- is_hr_team_member() (used to gate Payroll's "New run" button, among
  -- other HR screens) checks hr_team_members, NOT staff_roles -- the two
  -- are separate membership patterns in this codebase (see the bd/it
  -- module RBAC unification note). The staff_roles row above alone does
  -- not make hr@test.local an HR team member; this insert does.
  insert into hr_team_members (tenant_id, user_id, role)
  values (v_tenant_id, v_hr_user_id, 'admin')
  on conflict (tenant_id, user_id) do nothing;

  -- Two demo employees with compensation records, mirroring the
  -- payroll SQL-test fixtures (test_payroll_generation.sql). Payroll's
  -- generate_payroll_items() pulls active employees joined to
  -- hr_employee_current_compensation -- with zero rows there, the e2e
  -- payroll spec's "generate items" step silently produces nothing
  -- (the run submits and approves, but there is no payroll behind it).
  -- generate_hr_employee_no() derives the number from NEW.tenant_id
  -- (no auth context needed), so these inserts are safe at this point
  -- in the file. employee emails are deliberately NOT @test.local
  -- login accounts -- these are just payrolled staff records.
  if not exists (select 1 from hr_employees where email = 'alice.anyanzwa@example.com') then
    insert into hr_employees (tenant_id, first_name, last_name, email, department_id, hire_date)
    values (v_tenant_id, 'Alice', 'Anyanzwa', 'alice.anyanzwa@example.com',
            '00000000-0000-0000-0000-000000000015', current_date - interval '1 year')
    returning id into v_emp1;
    insert into hr_employee_compensation (tenant_id, employee_id, basic_salary, effective_date, created_by)
    values (v_tenant_id, v_emp1, 300000, current_date - 30, v_hr_user_id);
  end if;

  if not exists (select 1 from hr_employees where email = 'brian.byaruhanga@example.com') then
    insert into hr_employees (tenant_id, first_name, last_name, email, department_id, hire_date)
    values (v_tenant_id, 'Brian', 'Byaruhanga', 'brian.byaruhanga@example.com',
            '00000000-0000-0000-0000-000000000015', current_date - interval '1 year')
    returning id into v_emp2;
    insert into hr_employee_compensation (tenant_id, employee_id, basic_salary, effective_date, created_by)
    values (v_tenant_id, v_emp2, 1200000, current_date - 30, v_hr_user_id);
  end if;

  -- PMO Manager and Machine Operations Manager, plus their starter
  -- lookup data, matching the empty-state hints already in the UI copy.
  if not exists (select 1 from auth.users where id = v_pmo_user_id) then
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at, confirmation_token, recovery_token,
      email_change, email_change_token_new, email_change_token_current,
      phone_change, phone_change_token, reauthentication_token
    ) values
    ('00000000-0000-0000-0000-000000000000', v_pmo_user_id, 'authenticated', 'authenticated',
     'pmo@test.local', extensions.crypt(gen_random_uuid()::text, extensions.gen_salt('bf')),
     now(), '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', '', '', '', '', ''),
    ('00000000-0000-0000-0000-000000000000', v_machine_user_id, 'authenticated', 'authenticated',
     'machine.ops@test.local', extensions.crypt(gen_random_uuid()::text, extensions.gen_salt('bf')),
     now(), '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', '', '', '', '', '');
  end if;

  insert into app_users (id, tenant_id, name, email, role_title) values
    (v_pmo_user_id, v_tenant_id, 'Test PMO Admin', 'pmo@test.local', 'PMO Manager'),
    (v_machine_user_id, v_tenant_id, 'Test Machine Ops Admin', 'machine.ops@test.local', 'Machine Operations Manager')
  on conflict (id) do nothing;

  insert into staff_roles (tenant_id, user_id, module, role) values
    (v_tenant_id, v_pmo_user_id, 'pmo', 'admin'),
    (v_tenant_id, v_machine_user_id, 'machine_operation', 'admin')
  on conflict (tenant_id, user_id, module) do nothing;

  insert into pmo_project_categories (tenant_id, name) values
    (v_tenant_id, 'Infrastructure'), (v_tenant_id, 'Building'),
    (v_tenant_id, 'Road'), (v_tenant_id, 'Water')
  on conflict (tenant_id, name) do nothing;

  insert into pmo_task_types (tenant_id, name) values
    (v_tenant_id, 'Design'), (v_tenant_id, 'Procurement'),
    (v_tenant_id, 'Construction'), (v_tenant_id, 'Inspection')
  on conflict (tenant_id, name) do nothing;

  insert into machine_types (tenant_id, name) values
    (v_tenant_id, 'Excavator'), (v_tenant_id, 'Bulldozer'),
    (v_tenant_id, 'Crane'), (v_tenant_id, 'Dump Truck')
  on conflict (tenant_id, name) do nothing;

  insert into maintenance_types (tenant_id, name) values
    (v_tenant_id, 'Preventive'), (v_tenant_id, 'Corrective'), (v_tenant_id, 'Inspection')
  on conflict (tenant_id, name) do nothing;
end $$;

-- ============================================================================
-- 3. Deputy General Manager and Project Manager (the high-threshold
--    approval branch: Chief -> Project Manager -> Deputy GM -> Finance).
--    These two were the only ones ever captured anywhere before this
--    file existed -- neither is created by any migration, archived or
--    otherwise. The tenant they depend on is now guaranteed to exist by
--    section 1 above, so the old "tenant not found, skip everything"
--    guard has been removed.
-- ============================================================================
do $$
declare
  v_tenant_id uuid := '00000000-0000-0000-0000-000000000001';
  v_gm_user_id uuid := '8fb20874-6f74-4c58-bda5-5716c5396bfb';
  v_pm_user_id uuid := '792c28b4-a7cf-4936-b6d2-596e8a3bc1ef';
begin
  -- Deputy General Manager (high-threshold approval terminal stage)
  if not exists (select 1 from auth.users where id = v_gm_user_id) then
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at, confirmation_token, recovery_token,
      email_change, email_change_token_new, email_change_token_current,
      phone_change, phone_change_token, reauthentication_token
    ) values (
      '00000000-0000-0000-0000-000000000000', v_gm_user_id, 'authenticated', 'authenticated',
      'gm@test.local', extensions.crypt(gen_random_uuid()::text, extensions.gen_salt('bf')),
      now(), '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', '', '', '', '', ''
    );
  end if;

  insert into app_users (id, tenant_id, name, email, role_title)
  values (v_gm_user_id, v_tenant_id, 'Test General Manager', 'gm@test.local', 'General Manager')
  on conflict (id) do nothing;

  insert into approval_assignments (tenant_id, user_id, workflow_stage_id, scope_type, threshold_max)
  values (v_tenant_id, v_gm_user_id, '00000000-0000-0000-0000-000000000036', 'global', null)
  on conflict (tenant_id, user_id, workflow_stage_id) do nothing;

  -- Project Manager (high-threshold branch, stage before Deputy GM)
  if not exists (select 1 from auth.users where id = v_pm_user_id) then
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at, confirmation_token, recovery_token,
      email_change, email_change_token_new, email_change_token_current,
      phone_change, phone_change_token, reauthentication_token
    ) values (
      '00000000-0000-0000-0000-000000000000', v_pm_user_id, 'authenticated', 'authenticated',
      'pm@test.local', extensions.crypt(gen_random_uuid()::text, extensions.gen_salt('bf')),
      now(), '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', '', '', '', '', ''
    );
  end if;

  insert into app_users (id, tenant_id, name, email, role_title)
  values (v_pm_user_id, v_tenant_id, 'Test Project Manager', 'pm@test.local', 'Project Manager')
  on conflict (id) do nothing;

  -- pm@test.local as a payroll approver so the payroll e2e spec can
  -- approve runs without a manual one-time grant in the UI. Payroll
  -- approval rights live in payroll_approvers (checked by
  -- is_payroll_approver()), a separate tier from staff_roles -- same
  -- pattern as hr_team_members/finance_team_members above. Role
  -- matches what grant_payroll_approver() inserts.
  insert into payroll_approvers (tenant_id, user_id, role, is_active)
  values (v_tenant_id, v_pm_user_id, 'approver', true)
  on conflict (tenant_id, user_id) do update set is_active = true;

  insert into approval_assignments (tenant_id, user_id, workflow_stage_id, scope_type, threshold_max)
  values (v_tenant_id, v_pm_user_id, '00000000-0000-0000-0000-000000000035', 'global', null)
  on conflict (tenant_id, user_id, workflow_stage_id) do nothing;

  -- is_payroll_approver() (gates approve_payroll_run/reject_payroll_run)
  -- checks payroll_approvers, which is a separate grant from the
  -- workflow-stage approval_assignments row above -- role_title alone
  -- does not make pm@test.local a payroll approver. Matches the row
  -- shape grant_payroll_approver() would insert (role='approver').
  -- Without this, e2e/payroll-disbursement.spec.ts's approval step fails
  -- with "nothing waiting on you" until an HR admin grants it manually
  -- via /hr/admin/payroll-approvers, per e2e/README.md.
  insert into payroll_approvers (tenant_id, user_id, role, is_active)
  values (v_tenant_id, v_pm_user_id, 'approver', true)
  on conflict (tenant_id, user_id) do nothing;
end $$;

-- Note on is_platform_admin for gm@test.local: the live project currently
-- has this false, even though 20260801132413_platform_admin_and_finance_team.sql
-- set it true when the platform-admin concept was introduced. This file
-- deliberately does not touch is_platform_admin on conflict, so it won't
-- fight whatever the current live/intended value is -- flagging this
-- drift for a human decision rather than guessing which one is correct.

-- ============================================================================
-- 4. Business Development: account, client, and a proposal already waiting
--    for approval -- for e2e/bd-proposal-approvals.spec.ts.
--
--    The proposal is seeded directly in pending_approval because the BD UI
--    creates drafts only: NewProposal always writes status 'draft' and no
--    screen advances a draft to in_review/pending_approval today (same
--    class of orphan as the pre-P2.5 tender lifecycle). Seeding the
--    pending row lets the approval screen itself be exercised end-to-end;
--    the missing submit-for-approval hop is a known roadmap gap, not an
--    oversight here.
-- ============================================================================
do $$
declare
  v_tenant_id   uuid := '00000000-0000-0000-0000-000000000001';
  v_bd_user_id  uuid := '3f7c1a2e-9b6d-4e8a-a1c4-2d5f6b7e8c9d';
  v_client_id   uuid := 'b61c2d34-5e6f-4a7b-8c9d-0e1f2a3b4c5d';
  v_proposal_id uuid := 'c7d28f3a-4e5b-4c6d-9a7e-1f2b3c4d5e6f';
begin
  if not exists (select 1 from auth.users where id = v_bd_user_id) then
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at, confirmation_token, recovery_token,
      email_change, email_change_token_new, email_change_token_current,
      phone_change, phone_change_token, reauthentication_token
    ) values (
      '00000000-0000-0000-0000-000000000000', v_bd_user_id, 'authenticated', 'authenticated',
      'bd@test.local', extensions.crypt(gen_random_uuid()::text, extensions.gen_salt('bf')),
      now(), '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', '', '', '', '', ''
    );
  end if;

  insert into app_users (id, tenant_id, name, email, role_title)
  values (v_bd_user_id, v_tenant_id, 'Test BD Officer', 'bd@test.local', 'Business Development Officer')
  on conflict (id) do nothing;

  -- is_business_dev() = has_module_role('bd', ...) -> staff_roles --
  -- bd has no *_team_members table of its own (unlike hr/finance).
  insert into staff_roles (tenant_id, user_id, module, role)
  values (v_tenant_id, v_bd_user_id, 'bd', 'manager')
  on conflict (tenant_id, user_id, module) do nothing;

  if not exists (select 1 from bd_clients where id = v_client_id) then
    insert into bd_clients (id, tenant_id, name, created_by)
    values (v_client_id, v_tenant_id, 'E2E Seed Client Ltd', v_bd_user_id);
  end if;

  -- bd_proposals has a composite FK (tenant_id, status) -> bd_proposal_
  -- statuses, so the 8 status rows must exist before ANY proposal row
  -- (draft NewProposal saves hit the same constraint when empty). Rows
  -- and colors mirror ProposalStatusesAdmin.tsx's "Seed 8 Statuses".
  insert into bd_proposal_statuses (tenant_id, status, label, color, order_index)
  select v_tenant_id, s.status, s.label, s.color, s.ord
  from (values
    ('draft',            'Draft',            '#bdbdbd', 0),
    ('in_review',        'In Review',        '#ffcc80', 1),
    ('pending_approval', 'Pending Approval', '#fff176', 2),
    ('approved',         'Approved',         '#81c784', 3),
    ('sent',             'Sent',             '#64b5f6', 4),
    ('accepted',         'Accepted',         '#4caf50', 5),
    ('rejected',         'Rejected',         '#e57373', 6),
    ('expired',          'Expired',          '#9e9e9e', 7)
  ) as s(status, label, color, ord)
  where not exists (
    select 1 from bd_proposal_statuses
    where tenant_id = v_tenant_id and status = s.status
  );

  if not exists (select 1 from bd_proposals where id = v_proposal_id) then
    insert into bd_proposals (
      id, tenant_id, proposal_no, title, client_id, total_value,
      currency, status, version, content, created_by
    ) values (
      v_proposal_id, v_tenant_id, 'PRP-E2E-0001', 'E2E Pending Approval Proposal',
      v_client_id, 120000, 'UGX', 'pending_approval', 1,
      'Seeded in pending_approval for the approvals e2e spec.', v_bd_user_id
    );
  end if;
end $$;

-- ============================================================================
-- 5. Company admin: account for e2e/company-admin-org-setup.spec.ts.
--
--    No seeded account was a company admin (is_company_admin), so the
--    Company Administration area (/company-admin/*, guarded by
--    RequireTenantAdmin and is_tenant_admin() in RLS) could not be
--    exercised end-to-end. This account is a company admin with NO module
--    role and NO finance row, which is exactly the persona the
--    departments/organizations ownership rules (20261001120000) are written
--    for. Non-admin personas for the negative checks reuse hr@test.local
--    and finance@test.local from section 2.
-- ============================================================================
do $$
declare
  v_tenant_id   uuid := '00000000-0000-0000-0000-000000000001';
  v_cadmin_id   uuid := '04eb905c-4c26-4596-bea6-55621574c65b';
begin
  if not exists (select 1 from auth.users where id = v_cadmin_id) then
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at, confirmation_token, recovery_token,
      email_change, email_change_token_new, email_change_token_current,
      phone_change, phone_change_token, reauthentication_token
    ) values (
      '00000000-0000-0000-0000-000000000000', v_cadmin_id, 'authenticated', 'authenticated',
      'company.admin@test.local', extensions.crypt(gen_random_uuid()::text, extensions.gen_salt('bf')),
      now(), '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', '', '', '', '', ''
    );
  end if;

  insert into app_users (id, tenant_id, name, email, role_title, is_company_admin)
  values (v_cadmin_id, v_tenant_id, 'Test Company Admin', 'company.admin@test.local', 'Company Administrator', true)
  on conflict (id) do update set is_company_admin = true;
end $$;

-- ============================================================================
-- 6. UAT tenant: Pearl Risk Brokers Ltd (fictional insurance brokerage).
--
--    A complete, fictional brokerage for end-to-end UAT. It is set up the way
--    a real company is: the Insurance Brokerage industry template is applied
--    (modules, 8 departments, 21 GL accounts and posting rules), then users,
--    bank accounts, insurers, clients and policies are created through the
--    same RPCs the app uses, so the data passes the real guards and posting.
--
--    LOCAL ONLY, like the rest of this file. Logins need scripts/set-local-test-password first.
--    Idempotent: skipped when the tenant already exists. Skipped with a notice
--    when no platform admin is set (apply_template needs one).
-- ============================================================================
do $$
declare
  v_t        uuid := '00000000-0000-0000-0000-00000000b001';
  v_admin_pa uuid := 'c50dcbbf-78af-4582-b215-499f83ea47f0';  -- it@test.local (platform admin)
  v_u_admin  uuid := '00000000-0000-0000-0000-00000000b101';  -- ins.admin
  v_u_mgr    uuid := '00000000-0000-0000-0000-00000000b102';  -- ins.manager
  v_u_member uuid := '00000000-0000-0000-0000-00000000b103';  -- ins.member
  v_u_maker  uuid := '00000000-0000-0000-0000-00000000b104';  -- fin.maker
  v_u_check  uuid := '00000000-0000-0000-0000-00000000b105';  -- fin.checker
  v_u_recon  uuid := '00000000-0000-0000-0000-00000000b106';  -- fin.reconciler (third person)
  v_u_fin_m uuid := '00000000-0000-0000-0000-00000000b107';  -- ins.fin.maker (insurance manager + finance)
  v_u_fin_c uuid := '00000000-0000-0000-0000-00000000b108';  -- ins.fin.checker (insurance manager + finance)
  v_gl_bank  uuid; v_gl_trust uuid;
  v_ins_a uuid; v_ins_b uuid; v_ins_c uuid;
  v_line_motor uuid; v_line_prop uuid; v_line_med uuid;
  v_cl_a uuid; v_cl_b uuid; v_cl_c uuid; v_cl_d uuid;
  v_p1 uuid; v_p2 uuid; v_p3 uuid; v_p4 uuid;
  v_risk_fleet uuid;
begin
  if exists (select 1 from tenants where id = v_t) then
    return;  -- already built
  end if;
  if not exists (select 1 from app_users where id = v_admin_pa and is_platform_admin) then
    raise notice 'UAT tenant skipped: no platform admin (it@test.local) in this database';
    return;
  end if;

  insert into tenants (id, name, industry_template)
  values (v_t, 'Pearl Risk Brokers Ltd (UAT)', 'insurance');

  -- 1. Industry template: modules, departments, GL chart and posting rules.
  perform set_config('request.jwt.claims',
    json_build_object('sub', v_admin_pa, 'role', 'authenticated')::text, true);
  set local role authenticated;
  perform apply_template(v_t, 'insurance', 'fill', 'UAT seed: fictional insurance brokerage');
  reset role;

  -- 2. Users. Same auth shape as the roster above; random unusable password for all.
  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token,
    email_change, email_change_token_new, email_change_token_current,
    phone_change, phone_change_token, reauthentication_token
  )
  select '00000000-0000-0000-0000-000000000000', u.id, 'authenticated', 'authenticated',
         u.email, extensions.crypt(gen_random_uuid()::text, extensions.gen_salt('bf')),
         '2026-10-16 00:00:00+00', '{"provider":"email","providers":["email"]}', '{}',
         '2026-10-16 00:00:00+00', '2026-10-16 00:00:00+00', '', '', '', '', '', '', '', ''
  from (values
    (v_u_admin,  'ins.admin@test.local'),
    (v_u_mgr,    'ins.manager@test.local'),
    (v_u_member, 'ins.member@test.local'),
    (v_u_maker,  'fin.maker@test.local'),
    (v_u_check,  'fin.checker@test.local'),
    (v_u_recon,  'fin.reconciler@test.local'),
    (v_u_fin_m,  'ins.fin.maker@test.local'),
    (v_u_fin_c,  'ins.fin.checker@test.local')
  ) as u(id, email)
  where not exists (select 1 from auth.users x where x.id = u.id);

  insert into app_users (id, tenant_id, name, email, role_title, department_id)
  select v.id, v_t, v.name, v.email, v.role_title,
         (select d.id from departments d where d.tenant_id = v_t and d.name = v.dept)
  from (values
    (v_u_admin,  'Pearl Insurance Admin',   'ins.admin@test.local',   'Insurance Administrator', 'Compliance & Risk'),
    (v_u_mgr,    'Pearl Account Manager',   'ins.manager@test.local', 'Placement Manager',       'Placement & Insurer Relations'),
    (v_u_member, 'Pearl Account Executive', 'ins.member@test.local',  'Account Executive',      'Client Service & Account Management'),
    (v_u_maker,  'Pearl Finance Maker',     'fin.maker@test.local',   'Accountant',             'Finance & Financial Reporting'),
    (v_u_check,  'Pearl Finance Checker',   'fin.checker@test.local', 'Financial Controller',   'Finance & Financial Reporting'),
    (v_u_recon,  'Pearl Bank Reconciler',   'fin.reconciler@test.local', 'Financial Accountant', 'Finance & Financial Reporting'),
    (v_u_fin_m,  'Pearl Insurance Finance Maker',   'ins.fin.maker@test.local',   'Placement Manager', 'Placement & Insurer Relations'),
    (v_u_fin_c,  'Pearl Insurance Finance Checker', 'ins.fin.checker@test.local', 'Placement Manager', 'Placement & Insurer Relations')
  ) as v(id, name, email, role_title, dept);

  insert into staff_roles (tenant_id, user_id, module, role) values
    (v_t, v_u_admin,  'insurance', 'admin'),
    (v_t, v_u_mgr,    'insurance', 'manager'),
    (v_t, v_u_member, 'insurance', 'member'),
    -- Hybrid users: insurance managers whose postings also require Finance
    -- membership. They exist so P2 edge-to-edge flows (endorsement posting +
    -- settlement) can be driven without conflating insurance authority with
    -- Finance authority in a single account.
    (v_t, v_u_fin_m,  'insurance', 'manager'),
    (v_t, v_u_fin_c,  'insurance', 'manager');
  insert into finance_team_members (tenant_id, user_id, role) values
    (v_t, v_u_maker, 'finance'),
    (v_t, v_u_check, 'finance'),
    (v_t, v_u_recon, 'finance'),
    (v_t, v_u_fin_m, 'finance'),
    (v_t, v_u_fin_c, 'finance');

  -- 2b. An endorsement clearing account. The insurance template has none, and every
  --     other balance-sheet account in it is a control or bank account, which the
  --     cancellation credit note refuses as an offset (CREDIT_NOTE_OFFSET). Without
  --     this a UAT user preparing an endorsement is only offered accounts that make
  --     the posted endorsement impossible to cancel. Not a control account.
  insert into gl_accounts (tenant_id, account_code, name, account_type)
  select v_t, '2090', 'Endorsement clearing', 'liability'
   where not exists (select 1 from gl_accounts where tenant_id = v_t and account_code = '2090');

  -- 3. Bank accounts, mapped to the template's GL accounts.
  select id into v_gl_bank  from gl_accounts where tenant_id = v_t and account_code = '1000';
  select id into v_gl_trust from gl_accounts where tenant_id = v_t and account_code = '1020';
  insert into fin_bank_accounts (tenant_id, name, kind, currency, gl_account_id) values
    (v_t, 'PEARL-OPERATING', 'operating',     'UGX', v_gl_bank),
    (v_t, 'PEARL-TRUST',     'client_money',  'UGX', v_gl_trust);

  -- 3b. Unmatched statement lines for the bank-adjustment flow (D4e).
  --
  -- Two lines on PEARL-OPERATING that no book entry will match: a bank charge
  -- and interest received. They exist so the reconciliation screen has
  -- something to adjust and the Playwright spec does not have to import a
  -- statement first. Written through import_bank_statement_batch as the
  -- reconciler: it is the same path the Import Statement dialog uses, it sets
  -- import_batch_id, and it enforces the account's currency (UGX).
  -- Skipped when the lines are already there, so a second reset is harmless.
  if not exists (
    select 1 from bank_statement_lines
     where tenant_id = v_t and bank_account = 'PEARL-OPERATING'
       and reference in ('D4E-CHARGE-1', 'D4E-INTEREST-1')
  ) then
    perform set_config('request.jwt.claims',
      json_build_object('sub', v_u_recon, 'role', 'authenticated')::text, true);
    set local role authenticated;
    perform import_bank_statement_batch(
      'PEARL-OPERATING',
      jsonb_build_array(
        jsonb_build_object('statement_date', current_date - 3,
                           'description', 'BANK CHARGES - MONTHLY',
                           'reference', 'D4E-CHARGE-1',
                           'amount', -45000),
        jsonb_build_object('statement_date', current_date - 2,
                           'description', 'CREDIT INTEREST',
                           'reference', 'D4E-INTEREST-1',
                           'amount', 12000)
      ),
      false);
    reset role;
  end if;

  -- 4. Insurers and product lines.
  insert into ins_insurers (tenant_id, code, name) values
    (v_t, 'SAV', 'Savanna General Insurance'),
    (v_t, 'NIL', 'Nile Mutual Assurance'),
    (v_t, 'EQT', 'Equator Re Insurers');
  select id into v_ins_a from ins_insurers where tenant_id = v_t and code = 'SAV';
  select id into v_ins_b from ins_insurers where tenant_id = v_t and code = 'NIL';
  select id into v_ins_c from ins_insurers where tenant_id = v_t and code = 'EQT';

  -- Client-money position test: UAT/e2e tenant runs it PERMISSIVE.
  -- The seed binds policies 1-3 (tens of millions UGX) with no premium collected, so
  -- their insurer payables dwarf the client money held and every commission transfer
  -- would be refused as a shortage (INS_TRANSFER_SHORTAGE). Every insurance test
  -- fixture neutralises the control the same way. This is a test-data choice, not a
  -- recommendation: production companies keep the 'enforce' default, and changing it
  -- there needs two approvers (ACCOUNTANT_PACK B9). It must be approved BEFORE the
  -- binds below, because an effective date cannot precede a posted journal entry.
  perform set_config('acct.via_rpc', 'on', true);
  insert into company_accounting_settings
    (tenant_id, setting_key, value, effective_from, rationale, status, review_status)
  values (v_t, 'ins.client_money_position_test', 'permissive', date '2000-01-01',
          'seed: UAT tenant binds uncollected policies', 'draft', 'unreviewed');
  update company_accounting_settings
     set status = 'approved', approved_by = v_u_admin, approved_at = now()
   where tenant_id = v_t and setting_key = 'ins.client_money_position_test' and status = 'draft';
  perform set_config('acct.via_rpc', 'off', true);

  insert into ins_product_lines (tenant_id, code, name) values
    (v_t, 'MOTOR', 'Motor Fleet'),
    (v_t, 'PROP',  'Commercial Property'),
    (v_t, 'MED',   'Group Medical');
  select id into v_line_motor from ins_product_lines where tenant_id = v_t and code = 'MOTOR';
  select id into v_line_prop  from ins_product_lines where tenant_id = v_t and code = 'PROP';
  select id into v_line_med   from ins_product_lines where tenant_id = v_t and code = 'MED';

  -- 4b. Insurer commission terms. Binding fails closed when neither an approved
  --     insurer agreement nor a reviewed company setting names a commission
  --     recognition mode (INS_COMMISSION_RECOGNITION_UNSET, 20261124011000), so each
  --     seeded insurer gets an approved term before any policy is bound. The mode is
  --     on_insurer_settlement, which is what an unconfigured company used to get, so
  --     the seeded journals and the specs that read them are unchanged.
  --     Inserted directly (as with the regulatory parameters below) because the
  --     approve RPC needs is_company_admin and the only seeded company admin
  --     belongs to another tenant. The table's own CHECKs still hold: approved_by
  --     differs from proposed_by, and both are real users of this company.
  --     effective_from is set well back so it covers every seeded inception date.
  insert into ins_insurer_commission_terms
    (tenant_id, insurer_id, mode, effective_from, status, agreed_ref, rationale,
     proposed_by, approved_by, approved_at)
  select v_t, i.id, 'on_insurer_settlement', current_date - 400, 'approved',
         'Seed: UAT placement agreement',
         'Seed data: commission is recognised when the insurer net item is settled.',
         v_u_fin_m, v_u_admin, now()
    from (values (v_ins_a), (v_ins_b), (v_ins_c)) as i(id);

  -- 5. Clients, policies and a claim, through the app RPCs as the account manager.
  perform set_config('request.jwt.claims',
    json_build_object('sub', v_u_mgr, 'role', 'authenticated')::text, true);
  set local role authenticated;

  v_cl_a := (ins_register_client('Kampala Transport Ltd', 'corporate', null, 'fleet@kampalatransport.test', '+256700000101', 'low')).id;
  v_cl_b := (ins_register_client('Lake Victoria Hotels Ltd', 'corporate', null, 'risk@lakevichotels.test', '+256700000102', 'medium')).id;
  v_cl_c := (ins_register_client('Mukasa Family Clinic', 'corporate', null, 'admin@mukasaclinic.test', '+256700000103', 'medium')).id;
  v_cl_d := (ins_register_client('Ruth Namukasa', 'individual', null, 'ruth.namukasa@example.test', '+256700000104', 'low')).id;

  v_p1 := (ins_create_policy(v_cl_a, v_ins_a, v_line_motor, current_date - 60, current_date + 305, 450000000, 'UGX', 12500000, 12.5, 'Fleet of 24 light and heavy vehicles', null)).id;
  v_p2 := (ins_create_policy(v_cl_b, v_ins_b, v_line_prop,  current_date - 30, current_date + 335, 2200000000, 'UGX', 18750000, 10, 'Hotel buildings, contents and business interruption', null)).id;
  v_p3 := (ins_create_policy(v_cl_c, v_ins_c, v_line_med,   current_date - 15, current_date + 350, 300000000, 'UGX', 9600000, 15, 'Group medical for 40 staff', null)).id;
  v_p4 := (ins_create_policy(v_cl_d, v_ins_a, v_line_med,   current_date, current_date + 365, 60000000, 'UGX', 1450000, 10, 'Individual medical, quote only', null)).id;

  -- Motor binding needs an issued certificate attached to the policy (ins_bind_policy).
  v_risk_fleet := ins_register_risk(v_cl_a, v_line_motor, 'vehicle', 'Fleet truck, Hino 500',
    'UAX 201K', 'SEED-CHASSIS-0001', 'SEED-ENGINE-0001', 'Hino', '500', 2020, 120000000);
  perform ins_load_certificate_range('MC-SEED-', 1, 1, 4);
  perform ins_issue_certificate('MC-SEED-0001', v_risk_fleet, 'Kampala branch');
  perform ins_link_policy_risk(v_p1, v_risk_fleet);
  perform ins_attach_certificate(v_p1, 'MC-SEED-0001');

  -- Bind requires an approved policy (20261106180000 + 20261106230000).
  -- Segregation of duties: submit as the account manager (current claims),
  -- approve as the insurance admin of THIS tenant (a different user), then bind
  -- as the manager. Not the platform admin: ins_decide_policy filters on
  -- get_my_tenant_id(), which for the platform admin is their own home tenant,
  -- so the policy comes back INS_NOT_FOUND.
  perform ins_submit_policy_for_approval(v_p1);
  perform ins_submit_policy_for_approval(v_p2);
  perform ins_submit_policy_for_approval(v_p3);
  perform set_config('request.jwt.claims',
    json_build_object('sub', v_u_admin, 'role', 'authenticated')::text, true);
  perform ins_decide_policy(v_p1, 'approved');
  perform ins_decide_policy(v_p2, 'approved');
  perform ins_decide_policy(v_p3, 'approved');
  perform set_config('request.jwt.claims',
    json_build_object('sub', v_u_mgr, 'role', 'authenticated')::text, true);
  perform ins_bind_policy(v_p1);
  perform ins_bind_policy(v_p2);
  perform ins_bind_policy(v_p3);

  perform ins_create_claim(v_p1, current_date - 20, current_date - 18,
    'Rear-end collision on Entebbe Road, two vehicles', 'SAV-CLM-0001', 3500000);

  reset role;

  -- 7. Regulatory parameter DRAFTS for this company (A1). Values come from the
  --    roadmap of 16 Oct 2026 and are marked UNVERIFIED. A draft is never used for
  --    posting. A company admin who is not the proposer approves each one with
  --    reg_approve_parameter. Keys not listed here have no value, so a lookup raises.
  insert into regulatory_parameters (tenant_id, parameter_key, value_num, currency,
                                     effective_from, source_ref, status, created_by)
  values
    (v_t, 'stamp_duty.policy', 35000, 'UGX', date '2017-01-01',
     'UNVERIFIED: URA stamp duty schedule, UGX 35,000 per policy; group policies pay once. Effective date to be confirmed.',
     'draft', v_u_admin),
    -- The accountant has confirmed this one: Income Tax Act s.134, 10% of GROSS
    -- commission paid to an insurance agent, in force from 1 July 2020.
    --
    -- Note what did NOT change on 1 July 2026. The rate stayed at 10%; what
    -- changed is that the tax became FINAL (s.139(aa), Income Tax (Amendment)
    -- Act 2026). So the rate is one row and the character is a separate key,
    -- instead of one row being edited at a boundary it does not have.
    (v_t, 'tax.wht_agent_commission_percent', 10, null, date '2020-07-01',
     'VERIFIED: Income Tax Act s.134 -- 10% of gross commission paid to an insurance agent, from 1 July 2020. Confirmed by the company accountant.',
     'draft', v_u_admin),
    (v_t, 'remittance.deadline_working_days', 1, null, date '2017-01-01',
     'UNVERIFIED: Insurance Act 2017 s.90(3), remit premium by the next working day. Later amendments not checked.',
     'draft', v_u_admin),
    (v_t, 'retention.policy_years', 10, null, date '2017-01-01',
     'UNVERIFIED: Insurance Act s.106, ten-year record retention. Not verified.',
     'draft', v_u_admin),
    -- Standard VAT rate, for the taxable fee categories only. Insurance
    -- brokerage fees are exempt under Schedule 3 of the VAT Act (brokerage is
    -- included in insurance services), so this rate is NOT the default for a
    -- broker fee and must not be applied to one.
    (v_t, 'tax.vat_standard_rate_percent', 18, null, date '2020-07-01',
     'UNVERIFIED: Uganda VAT Act standard rate, 18%. Accountant to confirm the current rate and any change in the VAT Amendment Act 2026, which takes effect 1 July 2026.',
     'draft', v_u_admin),
    -- Whether a client-paid insurance brokerage fee is a PROFESSIONAL FEE under
    -- Income Tax Act s.129 (6%), and so withheld by the client, is not settled.
    -- Being VAT-exempt does not answer it: exemption and withholding are
    -- independent. The row is seeded as an unapproved draft so that nothing can
    -- withhold at 6% by accident, and the source reference says so.
    (v_t, 'tax.wht_client_fee_percent', 6, null, date '2020-07-01',
     'UNVERIFIED: Income Tax Act s.129 / s.136 provide 6% withholding on professional fees and services to designated agents. Accountant to confirm whether a client-paid insurance brokerage fee falls under s.129, and whether s.129''s regular-compliance exemption applies to a given client. Do not approve until answered.',
     'draft', v_u_admin);

  -- The CHARACTER of the agent commission withholding, which is a different
  -- fact from the rate and has its own history. Two approved-effective windows:
  -- not final until 30 June 2026, final from 1 July 2026 (s.139(aa), Income Tax
  -- (Amendment) Act 2026, which commenced 1 July 2026). Both start as drafts
  -- like every other regulatory value: a value nobody approved must not post.
  insert into regulatory_parameters (tenant_id, parameter_key, value_text,
                                     effective_from, effective_to, source_ref, status, created_by)
  values
    (v_t, 'tax.wht_agent_commission_is_final', 'false', date '2020-07-01', date '2026-06-30',
     'VERIFIED: before 1 July 2026 the s.134 withholding on agent commission was not a final tax; the agent''s other income and annual return could affect the final position.',
     'draft', v_u_admin),
    (v_t, 'tax.wht_agent_commission_is_final', 'true', date '2026-07-01', null,
     'VERIFIED: Income Tax (Amendment) Act 2026 inserted s.139(aa), making the s.134 withholding on insurance agent commission a FINAL tax with effect from 1 July 2026 (assented 20 August 2026, commencing 1 July 2026).',
     'draft', v_u_admin);
end $$;
