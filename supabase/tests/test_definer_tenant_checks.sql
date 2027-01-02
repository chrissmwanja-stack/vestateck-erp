-- Another tenant must not read cancellation dates or write audit actors.
begin;
do $$
declare ta uuid := gen_random_uuid(); tb uuid := gen_random_uuid(); ub uuid := gen_random_uuid(); cx uuid := gen_random_uuid(); je uuid := gen_random_uuid(); r text; n int; c record;
begin
  insert into tenants(id,name) values (ta,'A'),(tb,'B');
  set local session_replication_role = replica;
  insert into app_users(id,tenant_id,name,email) values (ub,tb,'plain user B',ub||'@t.local');
  for c in select conname from pg_constraint where conrelid='ins_policy_cancellations'::regclass and contype='c' loop execute format('alter table ins_policy_cancellations drop constraint %I',c.conname); end loop;
  set local session_replication_role = origin;
  set local session_replication_role = replica;
  execute (select format('insert into ins_policy_cancellations(id,tenant_id,proposed_at,effective_date,%s) values (%L,%L,now(),current_date-30,%s)',
     string_agg(quote_ident(a.attname),','), cx, ta,
     string_agg(case when a.atttypid='uuid'::regtype then quote_literal(gen_random_uuid()) when a.atttypid in ('json'::regtype,'jsonb'::regtype) then '''{}''' when t.typcategory='N' then '1' when t.typcategory='D' then 'now()' when t.typcategory='B' then 'true' when t.typcategory='E' then (select quote_literal(enumlabel) from pg_enum where enumtypid=a.atttypid limit 1) else '''SECRET-A''' end, ','))
   from pg_attribute a join pg_type t on t.oid=a.atttypid where a.attrelid='ins_policy_cancellations'::regclass and a.attnum>0 and not a.attisdropped and a.attnotnull and not a.atthasdef and a.attname not in ('id','tenant_id','proposed_at','effective_date'));
  set local session_replication_role = origin;
  perform set_config('request.jwt.claims', json_build_object('sub',ub,'role','authenticated')::text, true);
  set local role authenticated;
  begin select ins_cancellation_settlement_date(cx)::text into r; raise exception 'FAIL: settlement_date answered another tenant' using errcode='ZZ001'; exception when others then if sqlstate='ZZ001' or sqlerrm not like 'INS_NOT_FOUND%' then raise; end if; end;
  begin select (x.*)::text into r from ins_cancellation_dates(cx) x; raise exception 'FAIL: dates answered another tenant' using errcode='ZZ001'; exception when others then if sqlstate='ZZ001' or sqlerrm not like 'INS_NOT_FOUND%' then raise; end if; end;
  begin perform ins_cancellation_effective_evidence_check(cx); raise exception 'FAIL: evidence_check answered another tenant' using errcode='ZZ001'; exception when others then if sqlstate='ZZ001' or sqlerrm not like 'INS_NOT_FOUND%' then raise; end if; end;
  reset role; set local session_replication_role = replica; insert into journal_entries(id,tenant_id,entry_date,description,source_type) values (je,ta,current_date,'A entry','manual'); set local session_replication_role = origin; set local role authenticated;
  begin perform fin_audit_record(ta, je, 'approved', 'forged by tenant B', null); raise exception 'FAIL: fin_audit_record callable by a signed-in user' using errcode='ZZ001'; exception when insufficient_privilege then null; end;
  reset role;
  set local session_replication_role = replica;
  update app_users set tenant_id = ta where id = ub;
  set local session_replication_role = origin;
  set local role authenticated;
  perform * from ins_cancellation_dates(cx);
  reset role;
  select count(*) into n from fin_transaction_actors where tenant_id=ta;
  if n <> 0 then raise exception 'FAIL: tenant A audit actors were written'; end if;
end $$;
rollback;
