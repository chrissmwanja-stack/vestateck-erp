-- Behavioural tenant-isolation sweep over every public table with tenant_id.
-- Seeds one row for tenant A (FKs and triggers off), then acts as the most
-- privileged user of tenant B and tries to read, update and delete it.
-- Local/CI databases only. Rolls back.
begin;
create temp table sweep(tbl text, result text, detail text) on commit drop;
grant all on sweep to authenticated;

do $$
declare
  ta uuid := gen_random_uuid(); tb uuid := gen_random_uuid(); ub uuid := gen_random_uuid();
  t record; c record; cols text; vals text; v text; lit text; n bigint; m text;
begin
  insert into tenants(id, name) values (ta, 'Sweep A'), (tb, 'Sweep B');
  insert into auth.users(id, email, raw_user_meta_data, raw_app_meta_data, aud, role, created_at, updated_at)
    values (ub, 'sweep-'||ub||'@test.local', '{}', '{}', 'authenticated', 'authenticated', now(), now());
  insert into app_users(id, tenant_id, name, email, is_company_admin)
    values (ub, tb, 'Sweep B admin', 'sweep-'||ub||'@test.local', true);
  foreach m in array array['insurance','finance','hr','procurement','inventory','projects','fleet','sales','crm','assets','documents','construction','contracts','manufacturing','payroll'] loop
    begin insert into tenant_modules(tenant_id, module) values (tb, m); exception when others then null; end;
    begin insert into staff_roles(tenant_id, user_id, module, role) values (tb, ub, m, 'admin'); exception when others then null; end;
  end loop;
  insert into finance_team_members(tenant_id, user_id, role) values (tb, ub, 'finance');

  -- Check constraints are about data shape, not isolation. Drop them for seeding;
  -- the rollback below restores them.
  for c in select con.conname, cl.relname from pg_constraint con
             join pg_class cl on cl.oid = con.conrelid
            where con.contype = 'c' and cl.relnamespace = 'public'::regnamespace
              and exists (select 1 from pg_attribute a where a.attrelid = cl.oid and a.attname = 'tenant_id') loop
    execute format('alter table public.%I drop constraint if exists %I', c.relname, c.conname);
  end loop;

  set local session_replication_role = replica;
  for t in select cl.oid, cl.relname from pg_class cl
             join pg_attribute a on a.attrelid = cl.oid and a.attname = 'tenant_id' and not a.attisdropped
            where cl.relnamespace = 'public'::regnamespace and cl.relkind in ('r','p')
              and cl.relname not in ('app_users','tenant_modules','staff_roles','finance_team_members')
            order by 2 loop
    cols := 'tenant_id'; vals := quote_literal(ta);
    for c in select a.attname, a.atttypid, a.attnum, ty.typtype, ty.typcategory
               from pg_attribute a join pg_type ty on ty.oid = a.atttypid
              where a.attrelid = t.oid and a.attnum > 0 and not a.attisdropped and a.attnotnull
                and (not a.atthasdef or (a.atttypid = 'uuid'::regtype and a.attname <> 'id')) and a.attidentity = '' and a.attgenerated = '' and a.attname <> 'tenant_id' loop
      select substring(pg_get_constraintdef(oid) from '''([^'']*)''::text') into lit
        from pg_constraint where conrelid = t.oid and contype = 'c' and c.attnum = any(conkey)
       order by cardinality(conkey) limit 1;
      v := case
        when c.typtype = 'e' then (select quote_literal(enumlabel) from pg_enum where enumtypid = c.atttypid order by enumsortorder limit 1)
        when c.atttypid = 'uuid'::regtype then quote_literal(gen_random_uuid())
        when c.typcategory = 'N' then '1'
        when c.typcategory = 'B' then 'true'
        when c.typcategory = 'D' then 'now()'
        when c.typcategory = 'A' then '''{}'''
        when c.atttypid in ('json'::regtype, 'jsonb'::regtype) then '''{}'''
        else quote_literal(coalesce(lit, 'UGX')) end;
      cols := cols || ',' || quote_ident(c.attname); vals := vals || ',' || v;
    end loop;
    begin
      execute format('insert into public.%I(%s) values (%s)', t.relname, cols, vals);
      insert into sweep values (t.relname, 'seeded', null);
    exception when others then
      insert into sweep values (t.relname, 'NOT COVERED', sqlerrm);
    end;
  end loop;
  set local session_replication_role = origin;
  insert into sweep
    select cl.relname, 'view', null from pg_class cl
      join pg_attribute a on a.attrelid = cl.oid and a.attname = 'tenant_id'
     where cl.relnamespace = 'public'::regnamespace and cl.relkind in ('v','m');

  perform set_config('request.jwt.claims', json_build_object('sub', ub, 'role', 'authenticated')::text, true);
  set local role authenticated;
  for t in select tbl as name, result as kind from sweep where result in ('seeded','view') loop
    foreach m in array case when t.kind = 'view' then array['read'] else array['read','update','delete'] end loop
      begin
        if m = 'read' then
          execute format('select count(*) from public.%I where tenant_id = %L', t.name, ta) into n;
        elsif m = 'update' then
          execute format('update public.%I set tenant_id = tenant_id where tenant_id = %L', t.name, ta);
          get diagnostics n = row_count;
        else
          execute format('delete from public.%I where tenant_id = %L', t.name, ta);
          get diagnostics n = row_count;
        end if;
        if n > 0 then insert into sweep values (t.name, 'LEAK', m); end if;
      exception
        when insufficient_privilege then null;
        when others then insert into sweep values (t.name, 'ERROR', m || ': ' || sqlerrm);
      end;
    end loop;
  end loop;
  reset role;
end $$;

select result, count(*) from sweep group by 1 order by 1;
select tbl, result, left(detail, 110) from sweep where result not in ('seeded','view') order by 2, 1;
do $$ begin
  if exists (select 1 from sweep where result = 'LEAK') then raise exception 'FAIL: cross-tenant access found'; end if;
end $$;
rollback;
