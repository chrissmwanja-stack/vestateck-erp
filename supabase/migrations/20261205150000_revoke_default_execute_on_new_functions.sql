-- Hardening, item 7 of the 2026-12-05 definer-function audit follow-up.
--
-- Until now every function a migration created in schema public was born
-- executable by `authenticated` (pg_default_acl for postgres/public/functions
-- listed authenticated=X). So any new SECURITY DEFINER helper was callable by
-- every signed-in user through PostgREST the moment it existed, and the audit
-- found eleven such helpers (20261205120000, 20261205140000). This removes the
-- default, so the next helper is closed unless a migration opens it on purpose.
--
-- What changes:  functions created from now on by postgres in public get
--                EXECUTE for postgres and service_role only.
-- What does not: every existing function keeps its current grants (default
--                privileges only apply to objects created after this runs), and
--                `create or replace function` keeps the grants of the function it
--                replaces.
--
-- What every later migration must now do: a function the web app calls through
-- .rpc(), or that an RLS policy, a view or a SECURITY INVOKER function calls as
-- the signed-in user, needs, in the same migration:
--     grant execute on function public.<name>(<arg types>) to authenticated;
-- A helper called only from SECURITY DEFINER functions needs nothing.
-- `drop function` followed by `create function` makes a NEW function, so it
-- needs the grant again. See supabase/MIGRATION_POLICY.md rule 13.
--
-- Idempotent; safe to apply live. The only direct effect on production is on
-- functions created after this migration.
alter default privileges for role postgres in schema public
  revoke execute on functions from public, anon, authenticated;

-- supabase_admin has its own default in public (anon/authenticated = X), which
-- affects functions that role creates, e.g. some extension installs. On hosted
-- Supabase postgres is usually not allowed to change another role's defaults, so
-- try it and carry on if refused: the migration must not fail on it.
do $$
begin
  alter default privileges for role supabase_admin in schema public
    revoke execute on functions from public, anon, authenticated;
exception
  when insufficient_privilege then
    raise notice 'could not change supabase_admin default privileges in public (permission denied); left as is';
end
$$;