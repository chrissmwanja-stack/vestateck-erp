-- Forward fix for 20261205150000: per-schema defaults ADD to global defaults.
-- A schema-level REVOKE cannot remove PostgreSQL's built-in PUBLIC EXECUTE.
-- This changes only FUTURE functions created by postgres (in every schema);
-- existing function ACLs and CREATE OR REPLACE grants are preserved. Migration
-- authors must explicitly grant RPC/RLS/invoker entry points. Review other-schema
-- extension installs when upgrading: functions are no longer implicitly public.
alter default privileges for role postgres
  revoke execute on functions from public, anon, authenticated;
alter default privileges for role postgres in schema public
  revoke execute on functions from public, anon, authenticated;
alter default privileges for role postgres in schema public
  grant execute on functions to service_role;

-- Hosted Supabase may not permit postgres to change this managed role. Report
-- that remaining creator-role exposure instead of claiming it has been fixed.
do $$
begin
  alter default privileges for role supabase_admin
    revoke execute on functions from public, anon, authenticated;
  alter default privileges for role supabase_admin in schema public
    revoke execute on functions from public, anon, authenticated;
exception when insufficient_privilege then
  raise notice 'supabase_admin defaults unchanged: platform-owner follow-up required if this role creates application functions';
end
$$;
