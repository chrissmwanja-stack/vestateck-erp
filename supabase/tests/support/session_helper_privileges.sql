-- LOCAL/CI TEST HARNESS ONLY. Included after BEGIN, before pg_temp helpers.
-- The global postgres default is intentionally closed. Test assertion/JWT
-- helpers are session-local and intentionally called under simulated client
-- roles. Grant their defaults only in THIS SESSION'S TEMP SCHEMA, never public.
-- Nothing here changes application-function ACLs or production schema defaults.
create temporary table if not exists __test_helper_acl_session (unused integer) on commit drop;
do $$
declare v_schema name;
begin
  select nspname into v_schema from pg_namespace where oid = pg_my_temp_schema();
  execute format('alter default privileges for role postgres in schema %I grant execute on functions to anon, authenticated, service_role', v_schema);
end $$;
