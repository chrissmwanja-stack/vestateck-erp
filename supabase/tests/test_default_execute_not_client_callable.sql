-- Read-only effective-default audit, including the GLOBAL fallback. Safe to
-- inspect on a deployed database; behavioral probes are in a separate local test.
do $$
declare
  v_bad text;
begin
  with creator as (
    select oid from pg_roles where rolname = 'postgres'
  ), defaults as (
    select coalesce(
      (select d.defaclacl from pg_default_acl d, creator c
       where d.defaclrole = c.oid and d.defaclnamespace = 0 and d.defaclobjtype = 'f'),
      acldefault('f', (select oid from creator))
    ) || coalesce(
      (select d.defaclacl from pg_default_acl d, creator c
       where d.defaclrole = c.oid
         and d.defaclnamespace = 'public'::regnamespace and d.defaclobjtype = 'f'),
      '{}'::aclitem[]
    ) as acl
  )
  select string_agg(distinct case when a.grantee = 0 then 'PUBLIC' else pg_get_userbyid(a.grantee) end, ', ')
    into v_bad
    from defaults d cross join lateral aclexplode(d.acl) a
   where a.privilege_type = 'EXECUTE'
     and (a.grantee = 0 or pg_get_userbyid(a.grantee) in ('anon', 'authenticated'));
  if v_bad is not null then
    raise exception 'new postgres-created functions in public still inherit client EXECUTE (global + schema): %', v_bad;
  end if;
  raise notice 'OK: global and public-schema defaults do not expose new postgres-created functions';
end
$$;
