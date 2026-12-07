-- Regression test for 20261016090000_ins_security_.hardening.sql (applied live)
-- and its follow-up 20261016100000_ins_security_hardening_followup.sql.
--
--   1. The five trigger-only functions cannot be executed by PUBLIC, anon,
--      authenticated or service_role (catalog check AND a real denied call).
--   2. No trigger function named ins_% / platform_ins_% is executable by a
--      client role (guards against the next older-style guard slipping through).
--   3. fin_ledger_currency, ins_via_rpc, ins_touch_updated_at and
--      post_journal_entry have search_path = public, pg_temp.
--   4. The guards still fire after the revoke: the bind fixture below runs as an
--      ordinary Insurance manager (ins_clients_guard, ins_policies_guard and the
--      touch trigger all execute), and ins_insurers_guard still rejects a direct
--      party-account change.
--
-- Run only on a disposable local/test database; every fixture rolls back.
\set ON_ERROR_STOP on
begin;
\ir support/session_helper_privileges.sql

create or replace function pg_temp.seed_commission_terms() returns void
language sql security definer set search_path = public, auth, pg_temp as $$
  insert into public.ins_insurer_commission_terms
    (tenant_id, insurer_id, mode, effective_from, status, agreed_ref, rationale,
     proposed_by, approved_by, approved_at)
  select i.tenant_id, i.id, 'on_insurer_settlement', date '2000-01-01', 'approved',
         'TEST-FIXTURE', 'test fixture default commission terms',
         (select id from auth.users order by id limit 1),
         (select id from auth.users order by id offset 1 limit 1),
         now()
    from public.ins_insurers i
   where not exists (
     select 1 from public.ins_insurer_commission_terms t
      where t.tenant_id = i.tenant_id and t.insurer_id = i.id and t.status = 'approved'
   );
$$;

-- Approval-workflow fix (20261106230000): bind now requires status =
-- 'approved', so tests go through submit -> approve -> bind.
create function pg_temp.approve_and_bind(p_id uuid) returns public.ins_policies
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  p public.ins_policies;
  v_tenant uuid;
  v_claims text := current_setting('request.jwt.claims', true);
  v_appr uuid;
begin
  -- Segregation of duties (ins_decide_policy): the submitter cannot approve
  -- their own policy, so approval is done by a separate insurance manager of
  -- the same tenant. One deterministic approver per tenant, created on demand.
  select tenant_id into v_tenant from public.ins_policies where id = p_id;
  v_appr := ('a9900000-0000-4000-8000-' || substr(replace(v_tenant::text, '-', ''), 1, 12))::uuid;

  perform public.ins_submit_policy_for_approval(p_id);

  insert into auth.users(id, email, raw_user_meta_data, raw_app_meta_data, aud, role, created_at, updated_at)
    values (v_appr, 'approver-' || v_appr || '@test.local', '{}', '{}', 'authenticated', 'authenticated', now(), now())
    on conflict (id) do nothing;
  insert into public.app_users(id, tenant_id, name, email)
    values (v_appr, v_tenant, 'Test policy approver', 'approver-' || v_appr || '@test.local')
    on conflict (id) do nothing;
  insert into public.staff_roles(tenant_id, user_id, module, role)
    select v_tenant, v_appr, 'insurance', 'manager'
    where not exists (select 1 from public.staff_roles
                      where tenant_id = v_tenant and user_id = v_appr and module = 'insurance');

  perform set_config('request.jwt.claims',
    json_build_object('sub', v_appr, 'role', 'authenticated')::text, true);
  perform public.ins_decide_policy(p_id, 'approved');
  perform set_config('request.jwt.claims', coalesce(v_claims, ''), true);

  p := public.ins_bind_policy(p_id);
  return p;
end $$;

-- Test fixture: a motor policy needs an issued certificate before it binds.
-- No-op unless the caller manages insurance, the policy is a draft on the MOTOR line,
-- and no certificate is attached yet.
create function pg_temp.motor_cert(p_policy uuid) returns void
language plpgsql as $$
declare pol ins_policies%rowtype; line_code text; r uuid; s text := replace(p_policy::text, '-', '');
begin
  if not can_manage_insurance() then return; end if;
  select * into pol from ins_policies where id = p_policy;
  if not found or pol.status <> 'draft' then return; end if;
  select code into line_code from ins_product_lines where id = pol.product_line_id;
  if line_code is distinct from 'MOTOR' then return; end if;
  if exists (select 1 from ins_certificate_stock where policy_id = p_policy and status = 'issued') then return; end if;
  r := ins_register_risk(pol.client_id, pol.product_line_id, 'vehicle', 'Test vehicle', null, 'CH' || s, null, null, null, null, 0);
  perform ins_load_certificate_range('C' || s || '-', 1, 1, 4);
  perform ins_issue_certificate('C' || s || '-0001', r, null);
  perform ins_link_policy_risk(p_policy, r);
  perform ins_attach_certificate(p_policy, 'C' || s || '-0001');
end $$;

create function pg_temp.expect_error(p_sql text, p_needle text, p_label text)
returns void language plpgsql as $$
begin
  begin
    execute p_sql;
  exception when others then
    if sqlerrm like '%' || p_needle || '%' then
      return;
    end if;
    raise exception 'FAIL: % raised the wrong error: %', p_label, sqlerrm;
  end;
  raise exception 'FAIL: % succeeded but should have failed with %', p_label, p_needle;
end $$;

create function pg_temp.expect_state(p_sql text, p_state text, p_label text)
returns void language plpgsql as $$
begin
  begin
    execute p_sql;
  exception when others then
    if sqlstate = p_state then
      return;
    end if;
    raise exception 'FAIL: % raised sqlstate % (%), expected %', p_label, sqlstate, sqlerrm, p_state;
  end;
  raise exception 'FAIL: % succeeded but should have failed with sqlstate %', p_label, p_state;
end $$;

create function pg_temp.assert(p_ok boolean, p_msg text)
returns void language plpgsql as $$
begin
  if not coalesce(p_ok, false) then raise exception 'FAIL: %', p_msg; end if;
end $$;

create function pg_temp.jwt(p_uid uuid)
returns void language sql as $$
  select set_config('request.jwt.claims',
    json_build_object('sub', p_uid, 'role', 'authenticated')::text, true);
$$;

-- ---------------------------------------------------------------------
-- 1 and 2. Catalog state
-- ---------------------------------------------------------------------
do $$
declare
  fn text;
  r record;
begin
  foreach fn in array array[
    'public.ins_claims_guard()',
    'public.ins_clients_guard()',
    'public.ins_insurers_guard()',
    'public.ins_policies_guard()',
    'public.ins_touch_updated_at()'
  ] loop
    perform pg_temp.assert(not has_function_privilege('anon', fn::regprocedure, 'EXECUTE'),
      fn || ' must not be executable by anon (or PUBLIC)');
    perform pg_temp.assert(not has_function_privilege('authenticated', fn::regprocedure, 'EXECUTE'),
      fn || ' must not be executable by authenticated');
    perform pg_temp.assert(not has_function_privilege('service_role', fn::regprocedure, 'EXECUTE'),
      fn || ' must not be executable by service_role');
  end loop;

  for r in
    select p.oid::regprocedure::text as sig
    from pg_proc p
    where p.pronamespace = 'public'::regnamespace
      and p.prorettype = 'trigger'::regtype
      and (p.proname like 'ins\_%' or p.proname like 'platform\_ins\_%')
  loop
    perform pg_temp.assert(not has_function_privilege('anon', r.sig::regprocedure, 'EXECUTE'),
      r.sig || ' is an insurance trigger function executable by anon');
    perform pg_temp.assert(not has_function_privilege('authenticated', r.sig::regprocedure, 'EXECUTE'),
      r.sig || ' is an insurance trigger function executable by authenticated');
  end loop;

  -- 3. search_path pinned
  foreach fn in array array[
    'public.fin_ledger_currency(uuid)',
    'public.ins_via_rpc()',
    'public.ins_touch_updated_at()',
    'public.post_journal_entry(uuid,text,uuid,date,text,jsonb)'
  ] loop
    perform pg_temp.assert(exists (
      select 1 from pg_proc p
      where p.oid = fn::regprocedure
        and 'search_path=pg_catalog, public, pg_temp' = any (coalesce(p.proconfig, '{}'))),
      fn || ' must have search_path=pg_catalog, public, pg_temp');
  end loop;

  -- ins_via_rpc and fin_ledger_currency stay callable: policies and guards use them.
  perform pg_temp.assert(has_function_privilege('authenticated', 'public.ins_via_rpc()'::regprocedure, 'EXECUTE'),
    'ins_via_rpc must stay executable by authenticated');
  perform pg_temp.assert(has_function_privilege('authenticated', 'public.fin_ledger_currency(uuid)'::regprocedure, 'EXECUTE'),
    'fin_ledger_currency must stay executable by authenticated');
  -- post_journal_entry stays closed to clients.
  perform pg_temp.assert(not has_function_privilege('authenticated', 'public.post_journal_entry(uuid,text,uuid,date,text,jsonb)'::regprocedure, 'EXECUTE')
    and not has_function_privilege('anon', 'public.post_journal_entry(uuid,text,uuid,date,text,jsonb)'::regprocedure, 'EXECUTE'),
    'post_journal_entry must not be executable by clients');
  raise notice 'PASS: catalog state (grants and search_path)';
end $$;

-- ---------------------------------------------------------------------
-- Real denied calls, as each client role
-- ---------------------------------------------------------------------
do $$
begin
  set local role anon;
  perform pg_temp.expect_state('select public.ins_claims_guard()',     '42501', 'anon calling ins_claims_guard');
  perform pg_temp.expect_state('select public.ins_clients_guard()',    '42501', 'anon calling ins_clients_guard');
  perform pg_temp.expect_state('select public.ins_insurers_guard()',   '42501', 'anon calling ins_insurers_guard');
  perform pg_temp.expect_state('select public.ins_policies_guard()',   '42501', 'anon calling ins_policies_guard');
  perform pg_temp.expect_state('select public.ins_touch_updated_at()', '42501', 'anon calling ins_touch_updated_at');
  reset role;

  set local role authenticated;
  perform pg_temp.expect_state('select public.ins_claims_guard()',     '42501', 'authenticated calling ins_claims_guard');
  perform pg_temp.expect_state('select public.ins_clients_guard()',    '42501', 'authenticated calling ins_clients_guard');
  perform pg_temp.expect_state('select public.ins_insurers_guard()',   '42501', 'authenticated calling ins_insurers_guard');
  perform pg_temp.expect_state('select public.ins_policies_guard()',   '42501', 'authenticated calling ins_policies_guard');
  perform pg_temp.expect_state('select public.ins_touch_updated_at()', '42501', 'authenticated calling ins_touch_updated_at');
  reset role;
  raise notice 'PASS: direct calls are denied for anon and authenticated';
end $$;

-- ---------------------------------------------------------------------
-- 4. Guards and touch trigger still fire for an ordinary Insurance manager.
--    Fixture mirrors test_ins_policy_cash.sql (a proven pattern).
-- ---------------------------------------------------------------------
do $$
declare
  ta uuid := gen_random_uuid();
  manager uuid := gen_random_uuid();
  bank_gl uuid; trust_gl uuid; ar_gl uuid; pay_gl uuid; unearned_gl uuid; income_gl uuid;
  line_id uuid; insurer uuid;
  c ins_clients%rowtype; p ins_policies%rowtype;
begin
  insert into tenants(id, name) values (ta, 'Hardening test');
  insert into auth.users(id, email, raw_user_meta_data, raw_app_meta_data, aud, role, created_at, updated_at)
    values (manager, 'hardening-' || manager || '@test.local', '{}', '{}', 'authenticated', 'authenticated', now(), now());
  insert into app_users(id, tenant_id, name, email)
    values (manager, ta, 'Hardening test manager', 'hardening-' || manager || '@test.local');
  insert into tenant_modules(tenant_id, module) values (ta, 'insurance');
  insert into staff_roles(tenant_id, user_id, module, role) values (ta, manager, 'insurance', 'manager');
  insert into gl_accounts(tenant_id, account_code, name, account_type) values (ta, '1000', 'Operating', 'asset') returning id into bank_gl;
  insert into gl_accounts(tenant_id, account_code, name, account_type) values (ta, '1020', 'Client money', 'asset') returning id into trust_gl;
  insert into gl_accounts(tenant_id, account_code, name, account_type) values (ta, '1100', 'AR', 'asset') returning id into ar_gl;
  insert into gl_accounts(tenant_id, account_code, name, account_type) values (ta, '2010', 'Insurer payable', 'liability') returning id into pay_gl;
  insert into gl_accounts(tenant_id, account_code, name, account_type) values (ta, '2020', 'Unearned commission', 'liability') returning id into unearned_gl;
  insert into gl_accounts(tenant_id, account_code, name, account_type) values (ta, '4000', 'Commission income', 'revenue') returning id into income_gl;
  insert into gl_posting_rules(tenant_id, account_role, gl_account_id) values
    (ta, 'bank', bank_gl), (ta, 'client_money_bank', trust_gl), (ta, 'ar_control', ar_gl),
    (ta, 'insurer_payable', pay_gl), (ta, 'unearned_commission', unearned_gl), (ta, 'commission_income', income_gl);

  perform pg_temp.jwt(manager);
  set local role authenticated;
  insert into ins_product_lines(tenant_id, code, name) values (ta, 'MOTOR', 'Motor') returning id into line_id;
  insert into ins_insurers(tenant_id, code, name) values (ta, 'ALPHA', 'Alpha') returning id into insurer; perform pg_temp.seed_commission_terms();
  c := ins_register_client('Hardening client', 'corporate', null, null, null, 'low');
  p := ins_create_policy(c.id, insurer, line_id, current_date, current_date + 365, 50000, 'UGX', 1000, 10, null, null);
  perform pg_temp.motor_cert(p.id); p := pg_temp.approve_and_bind(p.id);
  perform pg_temp.assert(p.status = 'active' and p.journal_entry_id is not null, 'policy binds with the guards in place');
  reset role;

  -- The insurers guard still rejects a direct party-account change (runs as owner;
  -- the trigger fires regardless of role). The bind RPC above leaves the
  -- transaction-local ins.via_rpc flag on, so clear it first; otherwise this
  -- statement would look like it came from an RPC.
  perform set_config('ins.via_rpc', '', true);
  perform pg_temp.expect_error(
    format('update ins_insurers set party_account_id = %L where id = %L', gen_random_uuid(), insurer),
    'INS_PARTY_ACCOUNT_RPC_ONLY', 'direct party account change');

  raise notice 'PASS: guards and touch trigger still fire for an ordinary Insurance manager';
end $$;

-- ---------------------------------------------------------------------
-- 5. Accountant pack v2 (20261124010100..20261124012000) SECURITY DEFINER
--    functions: none executable by anon or PUBLIC; no trigger or platform_*
--    helper executable by authenticated; every one pins search_path.
-- ---------------------------------------------------------------------
do $$
declare
  r record;
begin
  for r in
    select p.oid, p.oid::regprocedure::text as sig, p.proname, p.prorettype = 'trigger'::regtype as is_trig, p.proconfig
    from pg_proc p
    where p.pronamespace = 'public'::regnamespace
      and p.prosecdef
      and (
        p.proname like 'ins\_%'
        or p.proname like 'platform\_ins\_%'
        or p.proname like 'platform\_fin\_%'
        or p.proname like 'platform\_approval\_%'
        or p.proname in (
          'fin_open_item_consumed',
          'fin_dispose_open_item',
          'fin_require_manual_journal_reverser',
          'fin_reverse_manual_journal',
          'fin_resubmit_manual_journal',
          'fin_manual_journals_reversal_guard',
          'platform_session_is_mfa',
          'platform_require_mfa_for',
          'platform_gl_posting_roles'
        )
      )
  loop
    perform pg_temp.assert(not has_function_privilege('anon', r.oid, 'EXECUTE'),
      r.sig || ' must not be executable by anon');
    perform pg_temp.assert(not exists (
      select 1 from aclexplode(coalesce((select proacl from pg_proc where oid = r.oid), acldefault('f', (select proowner from pg_proc where oid = r.oid)))) a
      where a.grantee = 0 and a.privilege_type = 'EXECUTE'
    ), r.sig || ' must not be executable by PUBLIC');
    if r.is_trig or (r.proname like 'platform\_%' and r.proname not in ('platform_gl_posting_roles', 'platform_has_admin', 'platform_session_is_mfa', 'platform_require_mfa_for')) then
      perform pg_temp.assert(not has_function_privilege('authenticated', r.oid, 'EXECUTE'),
        r.sig || ' must not be executable by authenticated');
    end if;
    perform pg_temp.assert(exists (
      select 1 from unnest(coalesce(r.proconfig, '{}')) c where c like 'search_path=%'
    ), r.sig || ' must pin search_path');
  end loop;
  raise notice 'PASS: accountant pack v2 SECURITY DEFINER functions (grants and search_path)';
end $$;

rollback;