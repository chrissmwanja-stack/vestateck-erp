-- New functions that postgres creates in public must not default to client EXECUTE
-- (20261205150000). Catalog-only: read-only, safe against prod. It does not create
-- a function to try; it reads pg_default_acl.
do $$
declare
  v_bad  text;
  v_row  boolean;
  v_info text;
begin
  -- The row must exist: with no row, PostgreSQL's built-in default (EXECUTE for
  -- PUBLIC) applies, which is the worst case.
  select exists (
    select 1
    from pg_default_acl d
    join pg_namespace n on n.oid = d.defaclnamespace and n.nspname = 'public'
    where d.defaclobjtype = 'f' and pg_get_userbyid(d.defaclrole) = 'postgres'
  ) into v_row;

  if not v_row then
    raise exception 'no default ACL row for postgres/public/functions: new functions would be executable by PUBLIC';
  end if;

  select string_agg(distinct case when a.grantee = 0 then 'PUBLIC' else pg_get_userbyid(a.grantee) end, ', ')
    into v_bad
  from pg_default_acl d
  join pg_namespace n on n.oid = d.defaclnamespace and n.nspname = 'public'
  cross join lateral aclexplode(d.defaclacl) a
  where d.defaclobjtype = 'f'
    and pg_get_userbyid(d.defaclrole) = 'postgres'
    and a.privilege_type = 'EXECUTE'
    and (a.grantee = 0 or pg_get_userbyid(a.grantee) in ('anon', 'authenticated'));

  if v_bad is not null then
    raise exception 'new functions created by postgres in public are still executable by: %', v_bad;
  end if;

  -- supabase_admin's default may not be changeable from a migration: report, do not fail.
  select string_agg(distinct pg_get_userbyid(a.grantee), ', ')
    into v_info
  from pg_default_acl d
  join pg_namespace n on n.oid = d.defaclnamespace and n.nspname = 'public'
  cross join lateral aclexplode(d.defaclacl) a
  where d.defaclobjtype = 'f'
    and pg_get_userbyid(d.defaclrole) = 'supabase_admin'
    and a.privilege_type = 'EXECUTE'
    and pg_get_userbyid(a.grantee) in ('anon', 'authenticated');

  if v_info is not null then
    raise notice 'INFO: supabase_admin default in public still grants EXECUTE to: % (functions that role creates)', v_info;
  end if;

  raise notice 'OK: new postgres-created functions in public are not client-callable by default';
end
$$;