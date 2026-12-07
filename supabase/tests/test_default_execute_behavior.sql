-- LOCAL/CI ONLY: creates probes inside a rolled-back transaction. Run as postgres.
\set ON_ERROR_STOP on
begin;
set local role postgres;
create function public.__test_default_acl_private() returns integer
language sql security definer set search_path = public, pg_temp as $$ select 42 $$;
create function public.__test_default_acl_rpc() returns integer
language sql security definer set search_path = public, pg_temp as $$ select 43 $$;
grant execute on function public.__test_default_acl_rpc() to authenticated;
do $$
begin
  if has_function_privilege('anon', 'public.__test_default_acl_private()', 'EXECUTE')
     or has_function_privilege('authenticated', 'public.__test_default_acl_private()', 'EXECUTE') then
    raise exception 'private new function inherited client EXECUTE';
  end if;
  if not has_function_privilege('service_role', 'public.__test_default_acl_private()', 'EXECUTE') then
    raise exception 'private new function lost intended service_role access';
  end if;
  if has_function_privilege('anon', 'public.__test_default_acl_rpc()', 'EXECUTE')
     or not has_function_privilege('authenticated', 'public.__test_default_acl_rpc()', 'EXECUTE') then
    raise exception 'explicit RPC grant is not selective';
  end if;
end $$;
set local role authenticated;
do $$ begin
  begin
    perform public.__test_default_acl_private();
    raise exception 'authenticated executed private helper';
  exception when insufficient_privilege then null; end;
  if public.__test_default_acl_rpc() <> 43 then raise exception 'RPC stopped working'; end if;
end $$;
reset role;
set local role anon;
do $$ begin
  begin
    perform public.__test_default_acl_private();
    raise exception 'anon executed private helper';
  exception when insufficient_privilege then null; end;
end $$;
reset role;
set local role service_role;
select public.__test_default_acl_private();
reset role;
rollback;
