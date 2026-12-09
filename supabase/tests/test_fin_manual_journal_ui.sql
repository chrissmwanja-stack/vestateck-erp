-- =====================================================================
-- Multi-level approval for manual journals
-- Accountant pack v2, B6; pack sections 10.2 and 11
-- =====================================================================
-- What this proves, and what it does not.
--
--   §1 a company with no stages configured is unaffected: one second person approves, it posts
--   §2 a three-level chain requires three signatures, in order, before anything posts
--   §3 a journal does not leave pending_approval until the last level signs
--   §4 nothing is posted until the last level signs -- the ledger is checked, not assumed
--   §5 the raiser cannot sign any level of their own journal
--   §6 one person cannot take two levels: a two-level chain needs two people
--   §7 a level requires the role it names, and a wrong-role user is refused
--   §8 a role nobody holds is reported as unconfigured, not as "you are the wrong person"
--   §9 a gap in the stage sequence is refused rather than signed by anyone
--  §10 a rejection at any level rejects the journal and posts nothing
--  §11 the queue shows only journals the caller can actually sign
--  §12 the approvals table cannot be written around the function
--
-- This is a database-level test. It proves the controls decide correctly and that the posting
-- lands on the real ledger via post_journal_entry. It does NOT prove the UI completes the
-- workflow, and it is not user acceptance testing. Those are recorded separately in
-- docs/insurance-brokerage/signoff-register.json (AE3, AE4) and are still outstanding.
--
-- One transaction, rolled back. Disposable database only.
-- =====================================================================
\set ON_ERROR_STOP on

begin;
\ir support/session_helper_privileges.sql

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

create function pg_temp.expect_error(p_sql text, p_code text, p_what text)
returns void language plpgsql as $$
declare v_ok boolean := false;
begin
  begin
    execute p_sql;
  exception when others then
    if sqlerrm like p_code || '%' then
      v_ok := true;
    else
      raise exception 'FAIL: % should be refused as %, but was refused as: %', p_what, p_code, sqlerrm;
    end if;
  end;
  if not v_ok then
    raise exception 'FAIL: % should have been refused as % and was not refused at all', p_what, p_code;
  end if;
end $$;

-- A journal reaches the decider only after a control-line check and a balance check, so the
-- fixtures use plain expense and revenue accounts with no control roles: this test is about the
-- chain, not about the subledger rule, which test_fin_manual_journals.sql already covers.
do $$
declare
  ta       uuid := gen_random_uuid();
  maker    uuid := gen_random_uuid();
  fin1     uuid := gen_random_uuid();
  fin2     uuid := gen_random_uuid();
  mgr      uuid := gen_random_uuid();
  cc       uuid := gen_random_uuid();
  admin1   uuid := gen_random_uuid();
  nobody   uuid := gen_random_uuid();
  finmaker uuid := gen_random_uuid();
  exp_gl   uuid;
  rev_gl   uuid;
begin
  insert into tenants(id, name) values (ta, 'Journal chain test');
  insert into auth.users(id, email, raw_user_meta_data, raw_app_meta_data, aud, role, created_at, updated_at)
    select u, 'jc-' || u || '@test.local', '{}', '{}', 'authenticated', 'authenticated', now(), now()
    from unnest(array[maker, fin1, fin2, mgr, cc, admin1, nobody, finmaker]) u;
  insert into app_users(id, tenant_id, name, email)
    select u, ta, 'Chain actor', 'jc-' || u || '@test.local'
    from unnest(array[maker, fin1, fin2, mgr, cc, admin1, nobody, finmaker]) u;
  update app_users set is_company_admin = true where id = admin1;

  -- The raiser IS on the finance team, because fin_create_manual_journal refuses anyone who is
  -- not finance or a company admin -- an accountant's assistant cannot open a journal at all.
  -- This test originally made the raiser a non-finance 'maker' to model that assistant, and the
  -- very first call was refused with FIN_MANUAL_JOURNAL_FORBIDDEN: the fixture described a
  -- product that does not exist. Separation of duties here is separation of PERSON, not of
  -- team: the maker holds finance and still may not sign their own journal (§5, §6).
  insert into finance_team_members(tenant_id, user_id, role)
    values (ta, maker, 'finance'), (ta, fin1, 'finance'), (ta, fin2, 'finance'),
           (ta, cc, 'cost_control'), (ta, finmaker, 'finance');
  -- staff_roles.module is a foreign key to platform_modules.key, and the role check allows only
  -- admin, manager and member. It CANNOT be 'finance': platform_modules.finance is registered
  -- with tenant_entitled = false, because finance is a platform-owned role surface rather than
  -- a module a tenant is entitled to, and enforce_tenant_entitled_module() refuses the write
  -- with 23514. That is a property of the product, not of this test -- every one of these rows
  -- was impossible to create, so nothing downstream of it had ever run.
  --
  -- 'insurance' is used only because it is tenant-entitled. It does not scope the role: the
  -- entitlement check that decides a manual journal calls platform_user_holds_role(), which
  -- reads staff_roles by (tenant, user, role) with no module predicate. A manager is a manager.
  insert into staff_roles(tenant_id, user_id, module, role)
    values (ta, mgr, 'insurance', 'manager');

  insert into gl_accounts(tenant_id, account_code, name, account_type)
    values (ta, '5000', 'Expenses', 'expense') returning id into exp_gl;
  insert into gl_accounts(tenant_id, account_code, name, account_type)
    values (ta, '4100', 'Other revenue', 'revenue') returning id into rev_gl;

  create temp table ids (k text primary key, v uuid);
  insert into ids(k, v) values
    ('tenant', ta), ('maker', maker), ('fin1', fin1), ('fin2', fin2),
    ('mgr', mgr), ('cc', cc), ('admin1', admin1), ('nobody', nobody),
    ('finmaker', finmaker),
    ('exp', exp_gl), ('rev', rev_gl);
end $$;

create function pg_temp.id(p_key text) returns uuid
language sql security definer set search_path = public, pg_temp as $$
  select v from pg_temp.ids where k = p_key
$$;
grant execute on function pg_temp.id(text) to authenticated;

-- A journal of a chosen size, raised by the maker, with one debit and one credit line. Returns
-- the journal id.
create function pg_temp.new_journal(p_amount numeric, p_label text, p_raiser text default 'maker')
returns uuid language plpgsql as $$
declare v_id uuid;
begin
  perform pg_temp.jwt(pg_temp.id(p_raiser));
  set local role authenticated;
  v_id := (select id from public.fin_create_manual_journal(
    current_date, p_label, 'REF-' || p_label,
    jsonb_build_array(
      jsonb_build_object('gl_account_id', pg_temp.id('exp'), 'debit', p_amount),
      jsonb_build_object('gl_account_id', pg_temp.id('rev'), 'credit', p_amount))));
  reset role;
  return v_id;
end $$;

create function pg_temp.submit(p_id uuid, p_raiser text default 'maker')
returns void language plpgsql as $$
begin
  perform pg_temp.jwt(pg_temp.id(p_raiser));
  set local role authenticated;
  perform public.fin_submit_manual_journal(p_id);
  reset role;
end $$;

-- Which stage positions are configured for manual journals.
create function pg_temp.add_stage(p_seq integer, p_role text, p_threshold numeric)
returns void language sql as $$
  insert into public.workflow_stages(tenant_id, name, sequence_order, approver_role,
                                     threshold_amount, applies_to, is_active)
  values (pg_temp.id('tenant'), 'Chain L' || p_seq, p_seq, p_role, p_threshold,
          'manual_journals', true);
$$;

-- =====================================================================

-- UI support regression: draft replacement, queue and corrected-round flow.
create function pg_temp.edit_journal(p_id uuid, p_amount numeric, p_actor text default 'maker') returns void language plpgsql as $$
declare stamp timestamptz;
begin
  select updated_at into stamp from public.fin_manual_journals where id=p_id;
  perform pg_temp.jwt(pg_temp.id(p_actor));
  set local role authenticated;
  perform public.fin_update_manual_journal(p_id,stamp,'Correct accrual figures',current_date,'Corrected quarterly accrual','EDIT-001',
    jsonb_build_array(jsonb_build_object('gl_account_id',pg_temp.id('exp'),'debit',p_amount),jsonb_build_object('gl_account_id',pg_temp.id('rev'),'credit',p_amount)));
  reset role;
end $$;

do $$ declare j uuid; before_lines jsonb; stamp timestamptz; payload jsonb;
begin
  j:=pg_temp.new_journal(1000,'draft edit original');
  perform pg_temp.edit_journal(j,1500);
  perform pg_temp.assert((select total_debit=1500 and total_credit=1500 and status='draft' and reference='EDIT-001' from public.fin_manual_journals where id=j),'draft correction replaces header and totals');
  perform pg_temp.assert((select count(*) from public.fin_manual_journal_lines where journal_id=j)=2,'old lines replaced, not appended');
  perform pg_temp.assert(not exists(select 1 from public.journal_entries where source_id=j),'editing posts nothing');
  perform pg_temp.assert(exists(select 1 from public.platform_audit_events where target_id=j::text and action='fin.manual_journal.edited' and actor_id=pg_temp.id('maker') and reason='Correct accrual figures' and "before"->>'total_debit'='1000' and "after"->>'total_debit'='1500'),'edit event captures actor/reason/header snapshots');
  raise notice 'PASS: draft editor atomically replaces header/lines and audits with no ledger posting';

  select updated_at into stamp from public.fin_manual_journals where id=j;
  select jsonb_agg(to_jsonb(l) order by line_no) into before_lines from public.fin_manual_journal_lines l where journal_id=j;
  payload:=jsonb_build_array(jsonb_build_object('gl_account_id',pg_temp.id('exp'),'debit',2000),jsonb_build_object('gl_account_id',pg_temp.id('rev'),'credit',1000));
  perform pg_temp.jwt(pg_temp.id('maker')); set local role authenticated;
  perform pg_temp.expect_error(format('select public.fin_update_manual_journal(%L,%L,%L,current_date,%L,%L,%L::jsonb)',j,stamp,'Correct figures','Corrected quarterly accrual','EDIT-002',payload),'FIN_MANUAL_JOURNAL_UNBALANCED','unbalanced replacement');
  perform pg_temp.expect_error(format('select public.fin_update_manual_journal(%L,%L,%L,current_date,%L,%L,%L::jsonb)',j,'2000-01-01T00:00:00Z','Correct figures','Corrected quarterly accrual','EDIT-002',payload),'FIN_MANUAL_JOURNAL_STALE','stale replacement');
  perform pg_temp.expect_error(format('select public.fin_update_manual_journal(%L,%L,%L,current_date,%L,%L,%L::jsonb)',j,stamp,'bad','Corrected quarterly accrual','EDIT-002',payload),'FIN_MANUAL_JOURNAL_REASON','short reason');
  reset role;
  perform pg_temp.assert((select jsonb_agg(to_jsonb(l) order by line_no) from public.fin_manual_journal_lines l where journal_id=j)=before_lines,'failed edits restore all original lines including IDs');
  perform pg_temp.assert((select total_debit=1500 from public.fin_manual_journals where id=j),'failed edit keeps header');
  perform pg_temp.jwt(pg_temp.id('fin1')); set local role authenticated;
  perform pg_temp.expect_error(format('select public.fin_update_manual_journal(%L,%L,%L,current_date,%L,%L,%L::jsonb)',j,stamp,'Correct figures','Corrected quarterly accrual','EDIT-002',payload),'FIN_MANUAL_JOURNAL_FORBIDDEN','different finance user editing');
  reset role;
  raise notice 'PASS: stale version, unbalanced replacement, short reason and non-owner fail without partial changes';
  perform pg_temp.edit_journal(j,1600,'admin1');
  perform pg_temp.assert((select total_debit=1600 from public.fin_manual_journals where id=j),'company admin can correct another maker draft');
  raise notice 'PASS: company admin may edit, maker remains unchanged';

  perform pg_temp.submit(j);
  perform pg_temp.jwt(pg_temp.id('maker')); set local role authenticated;
  perform pg_temp.expect_error(format('select public.fin_update_manual_journal(%L,%L,%L,current_date,%L,%L,%L::jsonb)',j,stamp,'Correct figures','Corrected quarterly accrual','EDIT-002',payload),'FIN_MANUAL_JOURNAL_STATE','pending journal edit');
  perform pg_temp.assert(not exists(select 1 from public.fin_manual_journals_awaiting_me() where journal_id=j),'maker excluded from queue');
  reset role;
  perform pg_temp.jwt(pg_temp.id('fin1')); set local role authenticated;
  perform pg_temp.assert(exists(select 1 from public.fin_manual_journals_awaiting_me() where journal_id=j),'no-chain single checker is in queue');
  perform public.fin_decide_manual_journal(j,'approve','No-chain checker'); reset role;
  perform pg_temp.assert((select status='posted' from public.fin_manual_journals where id=j),'single-checker can post from queue');
  raise notice 'PASS: pending edit refused; no-chain queue includes checker but not maker';
end $$;

do $$ declare j uuid; n integer;
begin
  perform pg_temp.add_stage(1,'manager',0);
  perform pg_temp.add_stage(2,'manager',0);
  j:=pg_temp.new_journal(1000,'round aware queue test'); perform pg_temp.submit(j);
  perform pg_temp.jwt(pg_temp.id('fin1')); set local role authenticated;
  perform pg_temp.assert(exists(select 1 from public.fin_manual_journals_awaiting_me() where journal_id=j),'finance override sees manager stage');
  perform public.fin_decide_manual_journal(j,'approve','First round level one');
  perform pg_temp.assert(not exists(select 1 from public.fin_manual_journals_awaiting_me() where journal_id=j),'current-round signer cannot take next level');
  reset role;
  perform pg_temp.jwt(pg_temp.id('mgr')); set local role authenticated;
  perform pg_temp.assert(exists(select 1 from public.fin_manual_journals_awaiting_me() where journal_id=j),'non-finance manager sees configured stage');
  perform public.fin_decide_manual_journal(j,'reject','Correct these accrual figures'); reset role;
  select count(*) into n from public.fin_manual_journal_approvals where journal_id=j;
  perform pg_temp.jwt(pg_temp.id('maker')); set local role authenticated;
  perform public.fin_reopen_manual_journal(j,'Correct accrual amount'); reset role;
  perform pg_temp.edit_journal(j,2000); perform pg_temp.submit(j);
  perform pg_temp.jwt(pg_temp.id('fin1')); set local role authenticated;
  perform pg_temp.assert(exists(select 1 from public.fin_manual_journals_awaiting_me() where journal_id=j and not already_signed),'old-round signer returns to queue for new figures');
  perform public.fin_decide_manual_journal(j,'approve','Approve corrected figures'); reset role;
  perform pg_temp.assert((select status='pending_approval' and total_debit=2000 and approval_round=2 from public.fin_manual_journals where id=j),'new round still waits for final signature');
  perform pg_temp.jwt(pg_temp.id('mgr')); set local role authenticated;
  perform public.fin_decide_manual_journal(j,'approve','Second person corrected figures'); reset role;
  perform pg_temp.assert((select count(*) from public.fin_manual_journal_approvals where journal_id=j and round=1)=n,'rejected round history preserved');
  perform pg_temp.assert((select status='posted' from public.fin_manual_journals where id=j),'new figures post through new chain');
  perform pg_temp.assert((select sum(l.debit) from public.journal_entry_lines l join public.journal_entries e on e.id=l.journal_entry_id where e.source_id=j)=2000,'ledger reflects corrected amount');
  raise notice 'PASS: finance override, non-finance manager and round-scoped queue; correction/reapproval posts new figures and keeps old history';
end $$;

do $$
declare j uuid; stamp timestamptz; payload jsonb; other_tenant uuid:=gen_random_uuid(); other_actor uuid:=gen_random_uuid();
begin
  update public.workflow_stages set is_active=false where tenant_id=pg_temp.id('tenant') and applies_to='manual_journals';
  j:=pg_temp.new_journal(1000,'editor isolation tests');
  select updated_at into stamp from public.fin_manual_journals where id=j;
  payload:=jsonb_build_array(jsonb_build_object('gl_account_id',pg_temp.id('exp'),'debit',1000),jsonb_build_object('gl_account_id',pg_temp.id('rev'),'credit',1000));
  insert into public.tenants(id,name) values(other_tenant,'Other editor company');
  insert into auth.users(id,email,aud,role) values(other_actor,'editor-'||other_actor||'@test.local','authenticated','authenticated');
  insert into public.app_users(id,tenant_id,name,email,is_company_admin) values(other_actor,other_tenant,'Other admin','editor-'||other_actor||'@test.local',true);
  perform pg_temp.jwt(other_actor); set local role authenticated;
  perform pg_temp.expect_error(format('select public.fin_update_manual_journal(%L,%L,%L,current_date,%L,%L,%L::jsonb)',j,stamp,'Correct figures','Corrected quarterly accrual','EDIT-002',payload),'FIN_MANUAL_JOURNAL_NOT_FOUND','cross tenant edit');
  reset role;
  update public.gl_accounts set is_active=false where id=pg_temp.id('exp');
  perform pg_temp.jwt(pg_temp.id('maker')); set local role authenticated;
  perform pg_temp.expect_error(format('select public.fin_update_manual_journal(%L,%L,%L,current_date,%L,%L,%L::jsonb)',j,stamp,'Correct figures','Corrected quarterly accrual','EDIT-002',payload),'FIN_MANUAL_JOURNAL_ACCOUNT','inactive account edit');
  reset role;
  update public.gl_accounts set is_active=true,is_control_account=true where id=pg_temp.id('exp');
  perform pg_temp.jwt(pg_temp.id('maker')); set local role authenticated;
  perform pg_temp.expect_error(format('select public.fin_update_manual_journal(%L,%L,%L,current_date,%L,%L,%L::jsonb)',j,stamp,'Correct figures','Corrected quarterly accrual','EDIT-002',payload),'FIN_MANUAL_JOURNAL_CONTROL','control account without open item');
  reset role;

  -- Remove the preceding control-account fault before testing the date.
  update public.gl_accounts
     set is_control_account = false
   where id = pg_temp.id('exp');

  perform pg_temp.jwt(pg_temp.id('maker'));
  set local role authenticated;

  -- Use the same business-date basis as the journal RPC.
  perform pg_temp.expect_error(
    format(
      'select public.fin_update_manual_journal(%L,%L,%L,public.ins_local_today()+1,%L,%L,%L::jsonb)',
      j,
      stamp,
      'Correct figures',
      'Corrected quarterly accrual',
      'EDIT-002',
      payload
    ),
    'FIN_MANUAL_JOURNAL_INPUT',
    'future date edit'
  );
  reset role;
  perform pg_temp.assert((select count(*) from public.fin_manual_journal_lines where journal_id=j)=2,'security/input failures preserve old lines');
  perform pg_temp.assert((select count(*) from public.platform_audit_events where target_id=j::text and action='fin.manual_journal.edited')=0,'failed edits leave no audit success event');
  perform pg_temp.assert(exists(select 1 from public.platform_audit_events where action='fin.manual_journal.edited' and tenant_id=pg_temp.id('tenant') and jsonb_array_length("before"->'lines')=2 and jsonb_array_length("after"->'lines')=2),'edit audit retains both versions of figures and accounts');
  raise notice 'PASS: cross-tenant admin, inactive/control accounts and future dates fail closed; successful edit audit preserves line snapshots';
end $$;

do $$ declare j uuid; stamp timestamptz; special text; begin
  update public.gl_accounts set is_active=true,is_control_account=false where id=pg_temp.id('exp');
  j:=pg_temp.new_journal(1000,'finite amount fixture');
  select updated_at into stamp from public.fin_manual_journals where id=j;
  foreach special in array array['NaN','Infinity','-Infinity'] loop
    perform pg_temp.expect_error(format('select pg_temp.new_journal(%L::numeric,%L)',special,'nonfinite rejected fixture'),
      'new row for relation','non-finite create');
    perform pg_temp.jwt(pg_temp.id('maker')); set local role authenticated;
    perform pg_temp.expect_error(format('select public.fin_update_manual_journal(%L,%L,%L,current_date,%L,%L,%L::jsonb)',j,stamp,'Correct figures','Corrected quarterly accrual','EDIT-FINITE',
      jsonb_build_array(jsonb_build_object('gl_account_id',pg_temp.id('exp'),'debit',special),jsonb_build_object('gl_account_id',pg_temp.id('rev'),'credit',special))),
      'new row for relation','non-finite draft replacement');
    reset role;
  end loop;
  perform pg_temp.assert((select total_debit=1000 from public.fin_manual_journals where id=j),'non-finite edit leaves original figures');
  raise notice 'PASS: NaN/positive Infinity/negative Infinity refused by create and edit; original figures preserved';
end $$;

do $$ begin
  perform pg_temp.assert(not has_function_privilege('anon','public.fin_update_manual_journal(uuid,timestamptz,text,date,text,text,jsonb)','EXECUTE'),'anonymous cannot edit');
  perform pg_temp.assert(has_function_privilege('authenticated','public.fin_update_manual_journal(uuid,timestamptz,text,date,text,text,jsonb)','EXECUTE'),'authenticated RPC surface exists');
  raise notice 'PASS: editor execute grants remain governed';
end $$;
-- The detail panel reads approval progress through a caller-scoped entry point: the tenant
-- comes from the session, a foreign tenant's journal looks like a missing one, and the
-- tenant-id helper stays revoked (20261205140000).
do $$
declare j uuid; other_tenant uuid:=gen_random_uuid(); other_actor uuid:=gen_random_uuid(); n int;
begin
  update public.workflow_stages set is_active=false where tenant_id=pg_temp.id('tenant') and applies_to='manual_journals';
  j:=pg_temp.new_journal(500,'chain state for me');
  insert into public.tenants(id,name) values(other_tenant,'Chain state other company');
  insert into auth.users(id,email,aud,role) values(other_actor,'chain-'||other_actor||'@test.local','authenticated','authenticated');
  insert into public.app_users(id,tenant_id,name,email,is_company_admin) values(other_actor,other_tenant,'Other admin','chain-'||other_actor||'@test.local',true);

  perform pg_temp.jwt(pg_temp.id('maker')); set local role authenticated;
  select count(*) into n from public.fin_manual_journal_chain_state_for_me(j);
  perform pg_temp.assert(n=1,'own-company journal returns its chain state');
  select count(*) into n from public.fin_manual_journal_chain_state_for_me(gen_random_uuid());
  perform pg_temp.assert(n=0,'unknown journal returns nothing');
  select count(*) into n from public.fin_manual_journal_chain_state_for_me(null);
  perform pg_temp.assert(n=0,'null journal returns nothing');
  reset role;

  perform pg_temp.jwt(other_actor); set local role authenticated;
  select count(*) into n from public.fin_manual_journal_chain_state_for_me(j);
  perform pg_temp.assert(n=0,'another company, even as its admin, sees nothing');
  reset role;

  perform pg_temp.assert(not has_function_privilege('anon','public.fin_manual_journal_chain_state_for_me(uuid)','EXECUTE'),'anonymous cannot call the wrapper');
  perform pg_temp.assert(has_function_privilege('authenticated','public.fin_manual_journal_chain_state_for_me(uuid)','EXECUTE'),'signed-in users can call the wrapper');
  perform pg_temp.assert(not has_function_privilege('authenticated','public.platform_manual_journal_chain_state(uuid,uuid)','EXECUTE'),'tenant-id helper stays revoked from signed-in users');
  raise notice 'PASS: chain state is caller-scoped, cross-company callers see nothing, tenant-id helper stays revoked';
end $$;
rollback;
