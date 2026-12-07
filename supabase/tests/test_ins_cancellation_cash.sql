-- Cancellation approval/accounting: standalone fixtures; no cash execution.
-- Run only on a disposable local/test database; every fixture rolls back.
\set ON_ERROR_STOP on
begin;
\ir support/session_helper_privileges.sql

create or replace function pg_temp.seed_commission_terms() returns void
language plpgsql security definer set search_path = public, auth, pg_temp as $$
begin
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
  perform set_config('acct.via_rpc', 'on', true);
  insert into public.company_accounting_settings
    (tenant_id, setting_key, value, effective_from, rationale, status, review_status)
  select distinct i.tenant_id, 'ins.client_money_position_test', 'permissive', date '2000-01-01',
         'test fixture: per-policy balance test', 'draft', 'unreviewed'
    from public.ins_insurers i
   where not exists (
     select 1 from public.company_accounting_settings s
      where s.tenant_id = i.tenant_id and s.setting_key = 'ins.client_money_position_test'
   ) and not exists (
     select 1 from public.journal_entries je
      where je.tenant_id = i.tenant_id
   );
  update public.company_accounting_settings
     set status = 'approved',
         approved_by = (select id from auth.users order by id limit 1),
         approved_at = now()
   where setting_key = 'ins.client_money_position_test' and status = 'draft';
  perform set_config('acct.via_rpc', 'off', true);
end $$;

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

-- Runs a statement that must fail with the given SQLSTATE (for RLS denials,
-- whose message text is not stable).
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

-- Acts as a user for the rest of the transaction (role switching stays inline).
create function pg_temp.jwt(p_uid uuid)
returns void language sql as $$
  select set_config('request.jwt.claims',
    json_build_object('sub', p_uid, 'role', 'authenticated')::text, true);
$$;

create function pg_temp.cash_match(sid uuid) returns uuid language plpgsql as $$
declare s fin_settlements%rowtype; bank text; line uuid; r bank_reconciliations%rowtype;
begin select * into s from fin_settlements where id=sid; select name into bank from fin_bank_accounts where id=s.bank_account_id;
 select id into line from import_bank_statement_lines(bank,jsonb_build_array(jsonb_build_object('statement_date',public.ins_local_today(),'amount',case s.direction when 'in' then s.amount else -s.amount end,'reference','Cash test exact bank evidence')));
 r:=match_bank_statement_line_to_settlement(line,sid); return r.id; end $$;

do $$
declare
  ta uuid:=gen_random_uuid(); tb uuid:=gen_random_uuid(); maker uuid:=gen_random_uuid(); checker uuid:=gen_random_uuid();
  reconciler uuid:=gen_random_uuid(); manager uuid:=gen_random_uuid(); outsider uuid:=gen_random_uuid(); other_fin uuid:=gen_random_uuid();
  trust_gl uuid; bank_gl uuid; ar_gl uuid; pay_gl uuid; unearned_gl uuid; income_gl uuid;
  trust uuid; operating uuid; otherbank uuid; line_id uuid; insurer uuid; premium_item uuid; payable_item uuid;
  c ins_clients%rowtype; p ins_policies%rowtype; p2 ins_policies%rowtype; draft ins_policies%rowtype;
  q ins_policy_cash_requests%rowtype; retry ins_policy_cash_requests%rowtype; outq ins_policy_cash_requests%rowtype;
  stale ins_policy_cash_requests%rowtype; rejected ins_policy_cash_requests%rowtype; broken ins_policy_cash_requests%rowtype;
  bankq ins_policy_cash_requests%rowtype; v jsonb; n integer; j integer; rec bank_reconciliations%rowtype;
  key uuid:=gen_random_uuid(); receipt_line uuid; payment_line uuid; rec2 uuid;
  beta uuid; fee_gl uuid; tax_gl uuid; a uuid; b uuid; config jsonb; charge_config jsonb; snap jsonb; jbefore integer;
  q1 ins_policy_cash_requests%rowtype; q2 ins_policy_cash_requests%rowtype; qa ins_policy_cash_requests%rowtype; qb ins_policy_cash_requests%rowtype;
  renewed ins_policies%rowtype; zero_policy ins_policies%rowtype; rollback_policy ins_policies%rowtype; commission_a uuid; commission_b uuid;
  cn ins_claims%rowtype; transfer_row ins_commission_transfers%rowtype; report jsonb; expected numeric; terms_input jsonb; charge_input jsonb; quote jsonb; before_journals integer; before_settlements integer; cancellation ins_policy_cancellations%rowtype; retry_case ins_policy_cancellations%rowtype; clearing uuid; ap_gl uuid; before_credits integer; saved_case uuid; pending_cash uuid; late_case ins_policy_cancellations%rowtype;
begin
  insert into tenants(id,name) values(ta,'Premium cash test A'),(tb,'Premium cash test B');
  insert into auth.users(id,email,raw_user_meta_data,raw_app_meta_data,aud,role,created_at,updated_at)
    select u,'premium-'||u||'@test.local','{}','{}','authenticated','authenticated',now(),now()
    from unnest(array[maker,checker,reconciler,manager,outsider,other_fin]) u;
  insert into app_users(id,tenant_id,name,email)
    select u,case when u=other_fin then tb else ta end,'Premium cash test actor','premium-'||u||'@test.local'
    from unnest(array[maker,checker,reconciler,manager,outsider,other_fin]) u;
  insert into finance_team_members(tenant_id,user_id,role) values(ta,maker,'finance'),(ta,checker,'finance'),(ta,reconciler,'finance'),(tb,other_fin,'finance');
  insert into tenant_modules(tenant_id,module) values(ta,'insurance'),(tb,'insurance');
  insert into staff_roles(tenant_id,user_id,module,role) values(ta,manager,'insurance','manager');
  insert into gl_accounts(tenant_id,account_code,name,account_type) values(ta,'1000','Operating','asset') returning id into bank_gl;
  insert into gl_accounts(tenant_id,account_code,name,account_type) values(ta,'1020','Client money','asset') returning id into trust_gl;
  insert into gl_accounts(tenant_id,account_code,name,account_type) values(ta,'1100','AR','asset') returning id into ar_gl;
  insert into gl_accounts(tenant_id,account_code,name,account_type) values(ta,'2010','Insurer payable','liability') returning id into pay_gl;
  insert into gl_accounts(tenant_id,account_code,name,account_type) values(ta,'2020','Unearned commission','liability') returning id into unearned_gl;
  insert into gl_accounts(tenant_id,account_code,name,account_type) values(ta,'4000','Commission income','revenue') returning id into income_gl;
  insert into gl_posting_rules(tenant_id,account_role,gl_account_id) values
    (ta,'bank',bank_gl),(ta,'client_money_bank',trust_gl),(ta,'ar_control',ar_gl),
    (ta,'insurer_payable',pay_gl),(ta,'unearned_commission',unearned_gl),(ta,'commission_income',income_gl);
  insert into fin_bank_accounts(tenant_id,name,kind,currency,gl_account_id) values(ta,'PREMIUM-TRUST','client_money','UGX',trust_gl) returning id into trust;
  insert into fin_bank_accounts(tenant_id,name,kind,currency,gl_account_id) values(ta,'PREMIUM-OPERATING','operating','UGX',bank_gl) returning id into operating;
  insert into fin_bank_accounts(tenant_id,name,kind,currency) values(tb,'OTHER-TRUST','operating','UGX') returning id into otherbank;
  perform pg_temp.jwt(manager); set local role authenticated;
  insert into ins_product_lines(tenant_id,code,name) values(ta,'MOTOR','Motor') returning id into line_id;
  insert into ins_insurers(tenant_id,code,name) values(ta,'ALPHA','Alpha') returning id into insurer; perform pg_temp.seed_commission_terms();
  c:=ins_register_client('Premium cash client','corporate',null,null,null,'low');
  p:=ins_create_policy(c.id,insurer,line_id,public.ins_local_today(),public.ins_local_today()+365,50000,'UGX',1000,10,null,null);
  perform pg_temp.motor_cert(p.id); p:=pg_temp.approve_and_bind(p.id);
  p2:=ins_create_policy(c.id,insurer,line_id,public.ins_local_today(),public.ins_local_today()+365,50000,'UGX',1000,10,null,null);
  perform pg_temp.motor_cert(p2.id); p2:=pg_temp.approve_and_bind(p2.id);
  draft:=ins_create_policy(c.id,insurer,line_id,public.ins_local_today(),public.ins_local_today()+365,50000,'UGX',1000,10,null,null);
  reset role;
  select id into premium_item from fin_open_items where source_id=p.id and source_type='ins_policy_premium';
  select id into payable_item from fin_open_items where source_id=p.id and source_type='ins_policy_insurer';

  perform pg_temp.assert((select count(*) from fin_open_items where source_id=p.id)=2,'legacy bind still creates exactly two open items');
  perform pg_temp.assert((select count(*) from journal_entry_lines where journal_entry_id=p.journal_entry_id)=3,'legacy bind journal is unchanged');
  perform pg_temp.assert((select not extended from ins_policy_financial_snapshots where policy_id=p.id),'legacy snapshot does not select the extended engine');
  insert into gl_accounts(tenant_id,account_code,name,account_type) values(ta,'4010','Broker fee income','revenue') returning id into fee_gl;
  insert into gl_accounts(tenant_id,account_code,name,account_type) values(ta,'2100','Output VAT liability','liability') returning id into tax_gl;
  insert into gl_posting_rules(tenant_id,account_role,gl_account_id) values(ta,'vat_output',tax_gl);
  perform pg_temp.jwt(manager); set local role authenticated;
  insert into ins_insurers(tenant_id,code,name,claim_payment_mode) values(ta,'BETA','Beta co-insurer','via_broker') returning id into beta; perform pg_temp.seed_commission_terms();
  config:=jsonb_build_array(jsonb_build_object('insurer_id',insurer,'is_lead',true,'share_pct',60,'commission_rate_pct',10,'insurer_policy_no','A-001','reviewed',true),
    jsonb_build_object('insurer_id',beta,'is_lead',false,'share_pct',40,'commission_rate_pct',20,'insurer_policy_no','B-001','reviewed',true));
  charge_config:=jsonb_build_array(
    jsonb_build_object('kind','insurer_pass_through','description','All insurers charge','amount',100,'recipient_mode','all_insurers','vat_mode','not_calculated','reviewed',true),
    jsonb_build_object('kind','insurer_pass_through','description','Beta only charge','amount',50,'recipient_mode','one_insurer','recipient_insurer_id',beta,'vat_mode','not_calculated','reviewed',true),
    jsonb_build_object('kind','broker_fee','description','Broker service fee','amount',50,'recipient_mode','broker','income_gl_account_id',fee_gl,'fee_class','other_taxable_service','fee_class_reason','Test fixture: a taxable administrative charge, not a brokerage fee','vat_mode','exclusive','vat_rate_pct',18,'reviewed',true));
  -- 18% here is only a test value, NOT a configured/default statutory rate.
  perform pg_temp.expect_error(format('select ins_set_policy_financial_configuration(%L,%L::jsonb,''[]''::jsonb)',draft.id,
    jsonb_set(config,'{0,share_pct}','59')),'INS_SHARE_TOTAL','shares must total exactly 100');
  perform pg_temp.expect_error(format('select ins_set_policy_financial_configuration(%L,%L::jsonb,''[]''::jsonb)',draft.id,
    jsonb_set(config,'{1,is_lead}','true')),'INS_SHARE_TOTAL','two leads are rejected');
  perform pg_temp.expect_error(format('select ins_set_policy_financial_configuration(%L,%L::jsonb,%L::jsonb)',draft.id,config,
    jsonb_set(charge_config,'{1,recipient_insurer_id}',to_jsonb(gen_random_uuid()::text))),'INS_CHARGE_RECIPIENT','charge recipient must participate');
  perform ins_set_policy_financial_configuration(draft.id,config,charge_config);
  perform pg_temp.expect_state(format('update ins_policy_insurer_shares set share_pct=1 where policy_id=%L',draft.id),'42501','no direct configuration DML');
  perform pg_temp.motor_cert(draft.id); draft:=pg_temp.approve_and_bind(draft.id);
  reset role;
  select id into a from ins_policy_insurer_shares where policy_id=draft.id and insurer_id=insurer;
  select id into b from ins_policy_insurer_shares where policy_id=draft.id and insurer_id=beta;
  select snapshot into snap from ins_policy_financial_snapshots where policy_id=draft.id;
  perform pg_temp.assert((select invoice_total=1209 and broker_fee_total=50 and vat_total=9 from ins_policy_financial_snapshots where policy_id=draft.id),'premium plus charges plus explicit fee VAT');
  perform pg_temp.assert(draft.commission_amount=140 and draft.net_premium_to_insurer=860,'policy header remains premium-only; charge payables are separate');
  perform pg_temp.assert((select premium_amount=600 and pass_through_amount=60 and commission_amount=60 and payable_amount=600 from ins_policy_insurer_shares where id=a),'lead receives its premium and pro-rata charge, commission excludes charges');
  perform pg_temp.assert((select premium_amount=400 and pass_through_amount=90 and commission_amount=80 and payable_amount=410 from ins_policy_insurer_shares where id=b),'Beta receives pro-rata plus specifically assigned charge');
  perform pg_temp.assert((select count(*) from fin_open_items where source_type='ins_policy_share_insurer' and source_id in(a,b))=2,'one Finance payable per participating insurer');
  perform pg_temp.assert((select sum(debit-credit) from journal_entry_lines where journal_entry_id=draft.journal_entry_id)=0,'extended bind journal balances');
  perform pg_temp.assert((select sum(debit) from journal_entry_lines where journal_entry_id=draft.journal_entry_id and gl_account_id=ar_gl)=1209,'client AR includes all invoice components');
  perform pg_temp.assert((select sum(credit) from journal_entry_lines where journal_entry_id=draft.journal_entry_id and gl_account_id=tax_gl)=9,'VAT posts to tax liability');
  perform pg_temp.assert((select sum(credit) from journal_entry_lines where journal_entry_id=draft.journal_entry_id and gl_account_id=fee_gl)=50,'broker fee posts separately to explicit income GL');
  select id into commission_a from ins_commission_entries where insurer_share_id=a;
  select id into commission_b from ins_commission_entries where insurer_share_id=b;
  perform pg_temp.assert(commission_a is not null and commission_b is not null,'separate deferred commission entries');
  raise notice 'PASS: unchanged legacy engine, exact shares/lead/recipients, per-insurer payables, charge segregation and optional VAT posting';

  -- All amounts are server-derived from the immutable bound allocation.
  terms_input:=jsonb_build_array(
   jsonb_build_object('insurer_id',insurer,'terms',jsonb_build_object('method','manual_review','contract_reference','Alpha agreed cancellation terms','manual_return_premium','300')),
   jsonb_build_object('insurer_id',beta,'terms',jsonb_build_object('method','manual_review','contract_reference','Beta agreed cancellation terms','manual_return_premium','200')));
  select jsonb_agg(jsonb_build_object('charge_id',ch.id,'refund_amount',round(ch.amount/2,2)::text,'legal_basis_confirmed',true,'basis','Contractual half refund confirmed',
    'insurer_refunds',case when ch.kind='broker_fee' then null else
      (select jsonb_agg(jsonb_build_object('insurer_id',sh.insurer_id,'refund_amount',
       round(case when ch.recipient_mode='one_insurer' then ch.amount else ch.amount*sh.share_pct/100 end/2,2)::text,'basis','Recipient contract permits half refund'))
       from ins_policy_insurer_shares sh where sh.policy_id=ch.policy_id and (ch.recipient_mode='all_insurers' or sh.insurer_id=ch.recipient_insurer_id)) end))
   into charge_input from ins_policy_charges ch where ch.policy_id=draft.id;
  select count(*) into before_journals from journal_entries;
  select count(*) into before_settlements from fin_settlements;
  perform pg_temp.jwt(maker); set local role authenticated;
  quote:=ins_preview_policy_cancellation(draft.id,public.ins_local_today(),terms_input,charge_input);
  perform pg_temp.assert(quote->>'invoice_credit'='604.50','return premium, charges, broker fee and original VAT reconcile');
  perform pg_temp.assert((quote->>'receivable_credit')::numeric=604.5 and (quote->>'client_refund_due')::numeric=0,'uncollected premiums produce a receivable credit, not cash refund');
  perform pg_temp.assert(quote->>'stage'='calculation_only' and not (quote->>'payment_authorized')::boolean and quote->>'funding_status'='not_checked','calculation cannot authorize a cancellation or payment');
  perform pg_temp.assert((quote->>'requires_finance_exception')::boolean,'client input cannot approve manual exceptions');
  perform pg_temp.assert((select (x->>'commission_clawback')::numeric=30 and (x->>'pass_through_refund')::numeric=30 and (x->>'total_insurer_credit')::numeric=300 from jsonb_array_elements(quote->'insurers') x where x->>'insurer_id'=insurer::text),'Alpha uses original 10 percent commission and actual charge recipients');
  perform pg_temp.assert((select (x->>'commission_clawback')::numeric=40 and (x->>'pass_through_refund')::numeric=45 and (x->>'total_insurer_credit')::numeric=205 from jsonb_array_elements(quote->'insurers') x where x->>'insurer_id'=beta::text),'Beta uses original 20 percent commission and includes its dedicated pass-through');
  select jsonb_agg(case when x->>'charge_id'=(select id::text from ins_policy_charges where policy_id=draft.id and recipient_mode='all_insurers') then
   jsonb_set(jsonb_set(x,'{refund_amount}','"60"'),'{insurer_refunds}',jsonb_build_array(
    jsonb_build_object('insurer_id',insurer,'refund_amount','60','basis','Alpha full refund allowed'),
    jsonb_build_object('insurer_id',beta,'refund_amount','0','basis','Beta charge non-refundable'))) else x end)
   into v from jsonb_array_elements(charge_input) x;
  report:=ins_preview_policy_cancellation(draft.id,public.ins_local_today(),terms_input,v);
  perform pg_temp.assert((select (x->>'pass_through_refund')::numeric=60 from jsonb_array_elements(report->'insurers') x where x->>'insurer_id'=insurer::text)
   and (select (x->>'pass_through_refund')::numeric=25 from jsonb_array_elements(report->'insurers') x where x->>'insurer_id'=beta::text),'recipient-specific terms override a pooled proportional charge refund');
  perform pg_temp.assert((select (x->>'refund_vat')::numeric=4.5 from jsonb_array_elements(quote->'charges') x where x->>'kind'='broker_fee'),'VAT credit follows original charged VAT, not a current rate');
  perform pg_temp.expect_error(format('select ins_preview_policy_cancellation(%L,public.ins_local_today(),%L::jsonb,''[]''::jsonb)',draft.id,terms_input),'INS_CANCELLATION_REVIEW_REQUIRED','every charge requires explicit refund/retention decision');
  perform pg_temp.expect_error(format('select ins_preview_policy_cancellation(%L,public.ins_local_today(),''[]''::jsonb,%L::jsonb)',draft.id,charge_input),'INS_CANCELLATION_REVIEW_REQUIRED','every original insurer requires its own terms');
  perform pg_temp.expect_error(format('select ins_preview_policy_cancellation(%L,public.ins_local_today()+1,%L::jsonb,%L::jsonb)',draft.id,terms_input,charge_input),'INS_CANCELLATION_INPUT','future cancellations not treated as current');
  perform pg_temp.expect_error(format('select ins_preview_policy_cancellation(%L,public.ins_local_today(),%L::jsonb,%L::jsonb)',draft.id,terms_input,jsonb_set(charge_input,'{0,legal_basis_confirmed}','false')),'INS_CANCELLATION_REVIEW_REQUIRED','charge retention/refund basis requires confirmation');
  perform pg_temp.expect_error(format('select ins_preview_policy_cancellation(%L,public.ins_local_today(),%L::jsonb,%L::jsonb)',draft.id,terms_input,jsonb_set(charge_input,'{0,refund_amount}','"9999"')),'INS_CANCELLATION_INPUT','charge over-refund blocked');
  reset role;
  perform pg_temp.assert((select count(*) from journal_entries)=before_journals and (select count(*) from fin_settlements)=before_settlements,'preview creates neither journals nor settlements');
  perform pg_temp.assert((select snapshot from ins_policy_financial_snapshots where policy_id=draft.id)=snap and (select status from ins_policies where id=draft.id)='active','original policy and snapshots remain unchanged');

  -- Stale previews are not durable promises: each call uses actual collections.
  perform pg_temp.jwt(maker); set local role authenticated;
  q:=ins_submit_policy_cash_request(draft.id,'receipt',trust,604.5,public.ins_local_today(),gen_random_uuid(),'Partial collection');
  perform pg_temp.jwt(checker);
  q:=ins_decide_policy_cash_request(q.id,'approve',null);
  quote:=ins_preview_policy_cancellation(draft.id,public.ins_local_today(),terms_input,charge_input);
  perform pg_temp.assert((quote->>'receivable_credit')::numeric=604.5 and (quote->>'client_refund_due')::numeric=0,'half paid, half credited leaves no cash refund');
  perform pg_temp.jwt(maker);
  q:=ins_submit_policy_cash_request(draft.id,'receipt',trust,604.5,public.ins_local_today(),gen_random_uuid(),'Remaining collection');
  perform pg_temp.jwt(checker);
  q:=ins_decide_policy_cash_request(q.id,'approve',null);
  quote:=ins_preview_policy_cancellation(draft.id,public.ins_local_today(),terms_input,charge_input);
  perform pg_temp.assert((quote->>'receivable_credit')::numeric=0 and (quote->>'client_refund_due')::numeric=604.5 and not (quote->>'payment_authorized')::boolean,'fully collected policy has refund liability estimate, not automatic payment authority');
  perform pg_temp.expect_state('select platform_ins_cancellation_money(''1'')','42501','private money helper not executable by client');
  perform pg_temp.expect_state(format('select platform_ins_calculate_insurer_cancellation(''{}'',''{}'',public.ins_local_today(),public.ins_local_today(),public.ins_local_today())'),'42501','private calculator cannot bypass authorized RPC');
  perform pg_temp.jwt(outsider);
  perform pg_temp.expect_error(format('select ins_preview_policy_cancellation(%L,public.ins_local_today(),%L::jsonb,%L::jsonb)',draft.id,terms_input,charge_input),'INS_FORBIDDEN','ordinary unauthorized actor denied');
  perform pg_temp.jwt(other_fin);
  perform pg_temp.expect_error(format('select ins_preview_policy_cancellation(%L,public.ins_local_today(),%L::jsonb,%L::jsonb)',draft.id,terms_input,charge_input),'INS_NOT_FOUND','cross-tenant Finance cannot access a policy');
  reset role;
  set local role anon;
  perform pg_temp.expect_state(format('select ins_preview_policy_cancellation(%L,public.ins_local_today(),''[]'',''[]'')',draft.id),'42501','anonymous preview denied');
  reset role;
  -- Dedicated clearing is deliberately not a posting role; existing role count stays unchanged.
  insert into gl_accounts(tenant_id,account_code,name,account_type) values(ta,'1199','Cancellation clearing','asset') returning id into clearing;
  insert into gl_accounts(tenant_id,account_code,name,account_type) values(ta,'2090','Refund/AP control','liability') returning id into ap_gl;
  insert into gl_posting_rules(tenant_id,account_role,gl_account_id) values(ta,'ap_control',ap_gl);
  perform pg_temp.jwt(manager); set local role authenticated;
  key:=gen_random_uuid();
  cancellation:=ins_submit_policy_cancellation(draft.id,public.ins_local_today(),terms_input,charge_input,'Insurer-approved cancellation',key);
  retry_case:=ins_submit_policy_cancellation(draft.id,public.ins_local_today(),terms_input,charge_input,'Insurer-approved cancellation',key);
  perform pg_temp.assert(cancellation.id=retry_case.id,'proposal retry returns same immutable proposal');
  perform pg_temp.expect_error(format('select ins_submit_policy_cancellation(%L,public.ins_local_today(),%L::jsonb,%L::jsonb,''Different payload'',%L)',draft.id,terms_input,charge_input,key),'INS_CANCELLATION_RETRY_CONFLICT','retry payload cannot change');
  perform pg_temp.expect_error(format('select ins_prepare_policy_cancellation(%L,%L)',cancellation.id,clearing),'INS_CASH_FORBIDDEN','Insurance cannot prepare Finance approval');
  perform pg_temp.jwt(maker);
  cancellation:=ins_prepare_policy_cancellation(cancellation.id,clearing);
  perform pg_temp.expect_error(format('select ins_decide_policy_cancellation(%L,''approve'',''Self review forbidden'',true)',cancellation.id),'INS_CANCELLATION_SELF_APPROVAL','Finance preparer cannot approve');
  perform pg_temp.jwt(checker);
  perform pg_temp.expect_error(format('select ins_decide_policy_cancellation(%L,''approve'',''Reviewed contract terms'',false)',cancellation.id),'INS_CANCELLATION_EXCEPTION','manual exception needs explicit independent acceptance');
  reset role;
    -- CANCELLATION_CASH_FIXTURE_READY: prepared canonical policy; no new cash.
  declare ca uuid; cb uuid; rq ins_cancellation_cash_requests%rowtype; rq2 ins_cancellation_cash_requests%rowtype;
    refund1 uuid; refunded uuid; remita uuid; withdrawal uuid; voidrq ins_cancellation_cash_requests%rowtype;
    row record; matchid uuid; cash_before integer; je_before integer; alt_bank uuid; alt_gl uuid; recovery uuid; return_cash uuid;
  begin
  perform pg_temp.jwt(checker); set local role authenticated;
  cancellation:=ins_decide_policy_cancellation(cancellation.id,'approve','Verified original allocations and refund calculations',true);
  reset role;
  select id into ca from ins_cancellation_insurer_adjustments where cancellation_id=cancellation.id and insurer_id=insurer;
  select id into cb from ins_cancellation_insurer_adjustments where cancellation_id=cancellation.id and insurer_id=beta;
  perform pg_temp.jwt(manager); set local role authenticated;
  perform pg_temp.assert((ins_cancellation_cash_context(draft.id)->>'available')::boolean and not(ins_cancellation_cash_context(draft.id)->>'can_finance')::boolean,'Insurance has read-only cancellation cash status');
  perform pg_temp.expect_state(format('select ins_cancellation_cash_context(%L,%L)',draft.id,trust),'42501','Insurance cannot query company-wide bank books');
  perform pg_temp.expect_error(format('select ins_submit_cancellation_cash(%L,''refund'',null,%L,null,1,public.ins_local_today(),''REF'',''Not authorized'',%L)',cancellation.id,trust,gen_random_uuid()),'INS_CASH_FORBIDDEN','Insurance cannot prepare cash');
  perform pg_temp.jwt(other_fin);
  perform pg_temp.expect_error(format('select ins_submit_cancellation_cash(%L,''refund'',null,%L,null,1,public.ins_local_today(),''REF'',''Other tenant'',%L)',cancellation.id,trust,gen_random_uuid()),'INS_NOT_FOUND','cross-tenant Finance cannot prepare cash');
  perform pg_temp.jwt(maker);
  perform pg_temp.expect_state('select platform_ins_cancellation_cash_position(null,null)','42501','private position not executable');
  perform pg_temp.expect_state('insert into ins_cancellation_cash_requests(tenant_id) values(null)','42501','no direct cash-context fabrication');
  perform pg_temp.expect_error(format('select ins_submit_cancellation_cash(%L,''refund'',null,%L,null,1,public.ins_local_today(),''REF'',''Unmatched funds are not cash authority'',%L)',cancellation.id,trust,gen_random_uuid()),'INS_CXL_CASH_FUNDS','unmatched original receipts cannot fund refunds');
  -- Exact original receipts require their existing independent third reconciler.
  perform pg_temp.jwt(reconciler);
  for row in select s.id from fin_settlements s join fin_allocations al on al.settlement_id=s.id join fin_open_items k on k.id=al.open_item_id where k.source_id=draft.id and k.source_type='ins_policy_premium' loop perform pg_temp.cash_match(row.id); end loop;
  perform pg_temp.jwt(maker);
  key:=gen_random_uuid();
  rq:=ins_submit_cancellation_cash(cancellation.id,'refund',null,trust,null,400,public.ins_local_today(),'CLIENT-PART-1','Verified client refund beneficiary',key);
  rq2:=ins_submit_cancellation_cash(cancellation.id,'refund',null,trust,null,400,public.ins_local_today(),'CLIENT-PART-1','Verified client refund beneficiary',key);
  perform pg_temp.assert(rq.id=rq2.id,'same maker retry returns same cash proposal');
  perform pg_temp.expect_error(format('select ins_submit_cancellation_cash(%L,''refund'',null,%L,null,399,public.ins_local_today(),''CLIENT-PART-1'',''Verified client refund beneficiary'',%L)',cancellation.id,trust,key),'INS_CXL_CASH_RETRY','idempotency key cannot change payload');
  refund1:=rq.id;
  rq2:=ins_submit_cancellation_cash(cancellation.id,'refund',null,trust,null,400,public.ins_local_today(),'CLIENT-PART-2','Second pending request reserves nothing',gen_random_uuid());
  perform pg_temp.expect_error(format('select ins_decide_cancellation_cash(%L,''approve'',''Maker self approval denied'')',rq.id),'INS_CXL_CASH_SELF_APPROVAL','maker cannot check refund');
  perform pg_temp.jwt(checker);
  rq:=ins_decide_cancellation_cash(rq.id,'approve','Checked beneficiary amount and actual funds');
  refunded:=rq.settlement_id;
  rq:=ins_decide_cancellation_cash(rq.id,'approve','Lost response retry must not double pay');
  perform pg_temp.assert(rq.id=refund1,'same checker approval retry does not repost');
  perform pg_temp.expect_error(format('select ins_decide_cancellation_cash(%L,''approve'',''Must recheck current funds'')',rq2.id),'INS_CXL_CASH_FUNDS','second request cannot overpay refund');
  perform pg_temp.expect_error(format('select pg_temp.cash_match(%L)',refunded),'INS_CXL_CASH_THIRD_PERSON','cash poster cannot reconcile');
  perform pg_temp.jwt(maker);
  perform pg_temp.expect_error(format('select pg_temp.cash_match(%L)',refunded),'INS_CXL_CASH_THIRD_PERSON','cash maker cannot reconcile');
  rq2:=ins_decide_cancellation_cash(rq2.id,'cancel','Amount no longer available after first refund');
  rq2:=ins_submit_cancellation_cash(cancellation.id,'refund',null,trust,null,204.5,public.ins_local_today(),'CLIENT-FINAL','Final refund within exact remaining liability',gen_random_uuid());
  perform pg_temp.jwt(checker); rq2:=ins_decide_cancellation_cash(rq2.id,'approve','Checked final refund remaining liability');
  perform pg_temp.jwt(reconciler); perform pg_temp.cash_match(refunded);
  perform pg_temp.expect_error(format('select unmatch_bank_reconciliation(%L)',(select br.id from bank_reconciliations br join fin_allocations al on al.settlement_id=br.settlement_id join fin_open_items k on k.id=al.open_item_id where k.source_id=draft.id and k.source_type='ins_policy_premium' limit 1)),'INS_CXL_CASH_FUNDS_IN_USE','cannot erase funding evidence after refund');
  perform pg_temp.jwt(maker);
  rq:=ins_submit_cancellation_cash(cancellation.id,'remittance',ca,trust,null,300,public.ins_local_today(),'ALPHA-RETAINED','Retained Alpha contractual liability',gen_random_uuid());
  perform pg_temp.jwt(checker); rq:=ins_decide_cancellation_cash(rq.id,'approve','Checked retained Alpha payable and funding'); remita:=rq.id;
  perform pg_temp.jwt(maker); rq:=ins_submit_cancellation_cash(cancellation.id,'remittance',cb,trust,null,205,public.ins_local_today(),'BETA-RETAINED','Retained Beta contractual liability',gen_random_uuid());
  perform pg_temp.jwt(checker); rq:=ins_decide_cancellation_cash(rq.id,'approve','Checked retained Beta payable and funding');
  reset role;
  perform pg_temp.assert((select sum(amount)=70 from ins_cancellation_commission_events where adjustment_id in(ca,cb)),'only retained commission is recognized after insurer liability settled');
  perform pg_temp.assert((select sum(amount)=140 and bool_and(status='deferred') from ins_commission_entries where policy_id=draft.id),'original commission entry amounts and status are immutable history');
  perform pg_temp.assert((select sum(amount)=70 and bool_and(status='earned') from ins_commission_ledger where policy_id=draft.id),'retained ledger projects newly earned commissions');
  perform pg_temp.jwt(maker); set local role authenticated;
  rq:=ins_submit_cancellation_cash(cancellation.id,'commission_withdrawal',ca,trust,operating,10,public.ins_local_today(),'ALPHA-EARNED','Withdraw only net retained earned commission',gen_random_uuid());
  perform pg_temp.jwt(checker); rq:=ins_decide_cancellation_cash(rq.id,'approve','Verified all refund reserves and retained commission'); withdrawal:=rq.id;
  reset role;
  perform pg_temp.assert((select sum(untransferred_commission)=60 from ins_commission_ledger where policy_id=draft.id),'commission position deducts only actual retained withdrawals');
  perform pg_temp.assert((select sum(l.debit-l.credit)=0 from ins_cancellation_cash_journals j join journal_entry_lines l on l.journal_entry_id=j.journal_entry_id where j.request_id=withdrawal and l.gl_account_id=clearing),'internal cash pair clears exactly');
  perform pg_temp.jwt(maker); set local role authenticated;
  voidrq:=ins_submit_cancellation_cash_void(remita,'Cannot void payable with commission already withdrawn',gen_random_uuid());
  perform pg_temp.jwt(checker);
  perform pg_temp.expect_error(format('select ins_decide_cancellation_cash(%L,''approve'',''Attempt to void used retained commission'')',voidrq.id),'INS_CXL_CASH_FUNDS_IN_USE','must reverse commission withdrawal before retained remittance');
  perform pg_temp.jwt(maker); voidrq:=ins_decide_cancellation_cash(voidrq.id,'cancel','Will reverse retained commission first');
  voidrq:=ins_submit_cancellation_cash_void(withdrawal,'Incorrect internal transfer needs correction',gen_random_uuid());
  perform pg_temp.jwt(checker); voidrq:=ins_decide_cancellation_cash(voidrq.id,'approve','Reviewed both internal legs and operating cash');
  perform pg_temp.jwt(maker); voidrq:=ins_submit_cancellation_cash_void(remita,'Correct retained payable transaction reference',gen_random_uuid());
  perform pg_temp.jwt(checker); voidrq:=ins_decide_cancellation_cash(voidrq.id,'approve','Reviewed retained payable correction');
  reset role;
  perform pg_temp.assert((select sum(amount)=40 from ins_cancellation_commission_events where adjustment_id in(ca,cb)),'retained recognition reverses exactly without mutating original history');
  perform pg_temp.assert((select outstanding_amount=300 from fin_open_item_balances where id=(select original_item_id from ins_cancellation_insurer_adjustments where id=ca)),'void restores retained payable');

  -- Fully remitted and commission-transferred legacy policy: recovery is not
  -- premium, commission return is not income, neither is usable until matched.
  perform pg_temp.jwt(maker); set local role authenticated;
  q:=ins_submit_policy_cash_request(p2.id,'receipt',trust,1000,public.ins_local_today(),gen_random_uuid()); perform pg_temp.jwt(checker); q:=ins_decide_policy_cash_request(q.id,'approve');
  perform pg_temp.jwt(reconciler); perform pg_temp.cash_match(q.settlement_id);
  perform pg_temp.jwt(maker); q:=ins_submit_policy_cash_request(p2.id,'remittance',trust,900,public.ins_local_today(),gen_random_uuid()); perform pg_temp.jwt(checker); q:=ins_decide_policy_cash_request(q.id,'approve');
  perform pg_temp.jwt(manager); select id into commission_a from ins_commission_entries where policy_id=p2.id;
  transfer_row:=ins_transfer_earned_commission(trust,operating,public.ins_local_today(),array[commission_a],'Original commission transferred');
  terms_input:=jsonb_build_array(jsonb_build_object('insurer_id',insurer,'terms',jsonb_build_object('method','manual_review','contract_reference','Half-return contractual approval','manual_return_premium','500')));
  cancellation:=ins_submit_policy_cancellation(p2.id,public.ins_local_today(),terms_input,'[]','Half-return paid-policy cancellation',gen_random_uuid()); perform pg_temp.jwt(maker); cancellation:=ins_prepare_policy_cancellation(cancellation.id,clearing);
  perform pg_temp.jwt(checker); cancellation:=ins_decide_policy_cancellation(cancellation.id,'approve','Verified paid policy refund and clawback',true);
  reset role; select id into ca from ins_cancellation_insurer_adjustments where cancellation_id=cancellation.id;
  perform pg_temp.jwt(maker); set local role authenticated;
  rq:=ins_submit_cancellation_cash(cancellation.id,'recovery',ca,trust,null,450,public.ins_local_today(),'INSURER-RETURN','Verified original insurer recovery debtor',gen_random_uuid());
  perform pg_temp.jwt(checker); rq:=ins_decide_cancellation_cash(rq.id,'approve','Verified insurer recovery bank receipt'); recovery:=rq.id;
  perform pg_temp.jwt(maker);
  perform pg_temp.expect_error(format('select ins_submit_cancellation_cash(%L,''refund'',null,%L,null,1,public.ins_local_today(),''REF'',''Insurer IOU is not cash'',%L)',cancellation.id,trust,gen_random_uuid()),'INS_CXL_CASH_FUNDS','unmatched recovery is not actual refund funds');
  perform pg_temp.jwt(reconciler); perform pg_temp.cash_match(rq.settlement_id);
  perform pg_temp.jwt(maker); rq:=ins_submit_cancellation_cash(cancellation.id,'commission_return',ca,operating,trust,50,public.ins_local_today(),'CLAWBACK-RETURN','Return original transferred commission clawback',gen_random_uuid());
  reset role;
  select count(*) into cash_before from fin_settlements; select count(*) into je_before from journal_entries;
  execute $ddl$create function pg_temp.fail_cxl_cash_late() returns trigger language plpgsql as $f$ begin if new.kind='commission_return' and new.status='posted' then raise exception 'FORCED_CXL_CASH_LATE'; end if; return new; end $f$ $ddl$;
  create trigger zz_cxl_cash_late before update on ins_cancellation_cash_requests for each row execute function pg_temp.fail_cxl_cash_late();
  perform pg_temp.jwt(checker); set local role authenticated;
  perform pg_temp.expect_error(format('select ins_decide_cancellation_cash(%L,''approve'',''Forced late paired-transfer rollback'')',rq.id),'FORCED_CXL_CASH_LATE','failure after both bank legs is atomic');
  reset role; drop trigger zz_cxl_cash_late on ins_cancellation_cash_requests;
  perform pg_temp.assert((select count(*) from fin_settlements)=cash_before and(select count(*) from journal_entries)=je_before and(select status='pending' and settlement_id is null and to_settlement_id is null from ins_cancellation_cash_requests where id=rq.id),'both settlement legs, journals and approval context roll back');
  set local role authenticated;
  perform pg_temp.jwt(checker); rq:=ins_decide_cancellation_cash(rq.id,'approve','Verified original operating bank and clawback'); return_cash:=rq.id;
  perform pg_temp.jwt(reconciler); perform pg_temp.cash_match(rq.to_settlement_id);
  perform pg_temp.jwt(maker);
  perform pg_temp.expect_error(format('select ins_submit_cancellation_cash(%L,''refund'',null,%L,null,500,public.ins_local_today(),''REF'',''Half matched transfer not cash'',%L)',cancellation.id,trust,gen_random_uuid()),'INS_CXL_CASH_FUNDS','half-matched commission return does not fund full refund');
  perform pg_temp.jwt(reconciler); perform pg_temp.cash_match(rq.settlement_id);
  reset role;
  insert into gl_accounts(tenant_id,account_code,name,account_type) values(ta,'1029','Different client bank','asset') returning id into alt_gl;
  insert into fin_bank_accounts(tenant_id,name,kind,currency,gl_account_id) values(ta,'DIFFERENT-TRUST','client_money','UGX',alt_gl) returning id into alt_bank;
  perform post_journal_entry(ta,'manual',gen_random_uuid(),public.ins_local_today(),'Other bank opening cash',jsonb_build_array(jsonb_build_object('gl_account_id',alt_gl,'debit',500),jsonb_build_object('gl_account_id',income_gl,'credit',500)));
  perform pg_temp.jwt(maker); set local role authenticated;
  perform pg_temp.expect_error(format('select ins_submit_cancellation_cash(%L,''refund'',null,%L,null,1,public.ins_local_today(),''WRONG-BANK'',''Other bank is not policy cash'',%L)',cancellation.id,alt_bank,gen_random_uuid()),'INS_CXL_CASH_FUNDS','positive cash at a different bank is not policy funding');
  reset role;
  select sum(l.debit-l.credit) into expected from journal_entry_lines l join journal_entries j on j.id=l.journal_entry_id and j.status='posted' where j.tenant_id=ta and l.gl_account_id=trust_gl;
  expected:=100; -- leave positive bank cash, but an unattributed shortage
  perform post_journal_entry(ta,'manual',gen_random_uuid(),public.ins_local_today(),'Temporary actual bank depletion',jsonb_build_array(jsonb_build_object('gl_account_id',alt_gl,'debit',expected),jsonb_build_object('gl_account_id',trust_gl,'credit',expected)));
  perform pg_temp.jwt(maker); set local role authenticated;
  perform pg_temp.expect_error(format('select ins_submit_cancellation_cash(%L,''refund'',null,%L,null,1,public.ins_local_today(),''NO-BOOK-CASH'',''Bank book must also fund payment'',%L)',cancellation.id,trust,gen_random_uuid()),'INS_CXL_CASH_FUNDS','positive bank balance cannot cover an unattributed shortage using another policy''s cash');
  reset role;
  perform post_journal_entry(ta,'manual',gen_random_uuid(),public.ins_local_today(),'Restore actual bank cash for test',jsonb_build_array(jsonb_build_object('gl_account_id',trust_gl,'debit',expected),jsonb_build_object('gl_account_id',alt_gl,'credit',expected)));
  perform pg_temp.jwt(maker); rq:=ins_submit_cancellation_cash(cancellation.id,'refund',null,trust,null,500,public.ins_local_today(),'CLIENT-REFUND','Verified refund after actual recoveries',gen_random_uuid());
  perform pg_temp.jwt(checker); rq:=ins_decide_cancellation_cash(rq.id,'approve','Verified full actual funding and client refund');
  reset role;
  perform pg_temp.assert((select outstanding_amount=0 from fin_open_item_balances where id=cancellation.refund_item_id),'fully recovered client refund liability settled');
  perform pg_temp.assert((select outstanding_amount=0 from fin_open_item_balances where id=(select recovery_item_id from ins_cancellation_insurer_adjustments where id=ca)),'insurer recovery receivable settled once');
  perform pg_temp.assert((select amount=100 and status='transferred' from ins_commission_entries where id=commission_a),'original transferred commission remains original');
  perform pg_temp.assert((platform_ins_cancellation_cash_position(cancellation.id,trust)->>'proven_cash')::numeric=0,'fully remitted scenario ends with zero policy client cash');
  perform pg_temp.jwt(maker); set local role authenticated;
  perform pg_temp.expect_error(format('select fin_void_settlement(%L,''Generic cash void forbidden'')',rq.settlement_id),'INS_CXL_CASH_VOID_REQUIRED','generic settlement void cannot bypass independent cancellation void');
  perform pg_temp.expect_error(format('select void_journal_entry(%L,''Generic journal void forbidden'')',(select journal_entry_id from fin_settlements where id=rq.settlement_id)),'INS_CXL_CASH_IMMUTABLE','cash journal cannot be independently voided');
  reset role;
  -- Retained co-insurer funding stays pro-rata under partial collections;
  -- a new remaining-premium receipt is separate from insurer recoveries.
  perform pg_temp.jwt(manager); set local role authenticated;
  rollback_policy:=ins_create_policy(c.id,insurer,line_id,public.ins_local_today(),public.ins_local_today()+365,50000,'UGX',1000,10,null,null);
  perform ins_set_policy_financial_configuration(rollback_policy.id,config,'[]');
  perform pg_temp.motor_cert(rollback_policy.id); rollback_policy:=pg_temp.approve_and_bind(rollback_policy.id);
  perform pg_temp.jwt(maker); q:=ins_submit_policy_cash_request(rollback_policy.id,'receipt',trust,100,public.ins_local_today(),gen_random_uuid()); perform pg_temp.jwt(checker); q:=ins_decide_policy_cash_request(q.id,'approve');
  perform pg_temp.jwt(reconciler); perform pg_temp.cash_match(q.settlement_id);
  perform pg_temp.jwt(manager);
  terms_input:=jsonb_build_array(jsonb_build_object('insurer_id',insurer,'terms',jsonb_build_object('method','non_refundable','contract_reference','Alpha non-refundable cover')),jsonb_build_object('insurer_id',beta,'terms',jsonb_build_object('method','non_refundable','contract_reference','Beta non-refundable cover')));
  cancellation:=ins_submit_policy_cancellation(rollback_policy.id,public.ins_local_today(),terms_input,'[]','Cancellation retains contractual premium',gen_random_uuid()); perform pg_temp.jwt(maker); cancellation:=ins_prepare_policy_cancellation(cancellation.id,clearing); perform pg_temp.jwt(checker); cancellation:=ins_decide_policy_cancellation(cancellation.id,'approve','Reviewed contractual non-refundable premium',false);
  reset role;
  select id into ca from ins_cancellation_insurer_adjustments where cancellation_id=cancellation.id and insurer_id=insurer; select id into cb from ins_cancellation_insurer_adjustments where cancellation_id=cancellation.id and insurer_id=beta;
  perform pg_temp.jwt(maker); set local role authenticated;
  perform pg_temp.expect_error(format('select ins_submit_cancellation_cash(%L,''remittance'',%L,%L,null,60.01,public.ins_local_today(),''ALPHA-CAP'',''Cannot take Beta allocation'',%L)',cancellation.id,ca,trust,gen_random_uuid()),'INS_CXL_CASH_FUNDS','Alpha cannot consume more than its pro-rata funded 60');
  rq:=ins_submit_cancellation_cash(cancellation.id,'remittance',ca,trust,null,60,public.ins_local_today(),'ALPHA-PART','Alpha 60 percent of actual collection',gen_random_uuid()); perform pg_temp.jwt(checker); rq:=ins_decide_cancellation_cash(rq.id,'approve','Verified pro-rata Alpha collection');
  perform pg_temp.jwt(maker); rq:=ins_submit_cancellation_cash(cancellation.id,'remittance',cb,trust,null,40,public.ins_local_today(),'BETA-PART','Beta 40 percent of actual collection',gen_random_uuid()); perform pg_temp.jwt(checker); rq:=ins_decide_cancellation_cash(rq.id,'approve','Verified pro-rata Beta collection');
  perform pg_temp.jwt(maker); rq:=ins_submit_cancellation_cash(cancellation.id,'premium_receipt',null,trust,null,900,public.ins_local_today(),'CLIENT-RETAINED','Collect remaining non-refundable premium',gen_random_uuid()); perform pg_temp.jwt(checker); rq:=ins_decide_cancellation_cash(rq.id,'approve','Verified remaining client receivable');
  perform pg_temp.jwt(maker);
  perform pg_temp.expect_error(format('select ins_submit_cancellation_cash(%L,''remittance'',%L,%L,null,1,public.ins_local_today(),''UNMATCHED'',''New receipt not bank matched'',%L)',cancellation.id,ca,trust,gen_random_uuid()),'INS_CXL_CASH_FUNDS','new unmatched premium cannot fund remittance');
  perform pg_temp.jwt(reconciler); perform pg_temp.cash_match(rq.settlement_id);
  perform pg_temp.jwt(maker); rq:=ins_submit_cancellation_cash(cancellation.id,'remittance',ca,trust,null,480,public.ins_local_today(),'ALPHA-FINAL','Final retained Alpha liability',gen_random_uuid()); perform pg_temp.jwt(checker); rq:=ins_decide_cancellation_cash(rq.id,'approve','Checked final Alpha retained liability');
  perform pg_temp.jwt(maker); rq:=ins_submit_cancellation_cash(cancellation.id,'remittance',cb,trust,null,280,public.ins_local_today(),'BETA-FINAL','Final retained Beta liability',gen_random_uuid()); perform pg_temp.jwt(checker); rq:=ins_decide_cancellation_cash(rq.id,'approve','Checked final Beta retained liability');
  reset role;
  perform pg_temp.assert((platform_ins_cancellation_cash_position(cancellation.id,trust)->>'proven_cash')::numeric=140,'remaining client-money cash equals independent retained commissions 60 plus 80');
  perform pg_temp.assert((select sum(amount)=140 from ins_cancellation_commission_events where adjustment_id in(ca,cb)),'retained earnings use insurer-specific original commission terms');
  perform pg_temp.expect_error(format('update fin_bank_accounts set gl_account_id=%L where id=%L',alt_gl,trust),'INS_CXL_CASH_BANK_HISTORY','cash evidence cannot be redirected by remapping bank GL');
  set constraints all immediate;
  raise notice 'PASS: cancellation recovery, real reconciled funding, refund reserve, retained pro-rata remittance, net commission, paired returns/withdrawals, independent voids and immutable history';
  end;
end $$;
rollback;
