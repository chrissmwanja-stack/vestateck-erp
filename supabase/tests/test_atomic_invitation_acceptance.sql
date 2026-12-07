-- LOCAL/CI ONLY. Full-schema transactional regression tests; every fixture rolls back.
\set ON_ERROR_STOP on
begin;
\ir support/session_helper_privileges.sql
create temp table invite_test_ids (k text primary key, id uuid not null) on commit drop;
insert into invite_test_ids select k, gen_random_uuid() from unnest(array[
  'tenant','other','suspended','admin','company','member','revoked','conflict','badgrant','legacy','unverified','banned','activation_fail'
]) k;
create function pg_temp.i(k text) returns uuid language sql as $$ select id from invite_test_ids t where t.k = $1 $$;
insert into public.tenants (id, name, status) values
  (pg_temp.i('tenant'), 'Atomic invite tenant', 'pending'),
  (pg_temp.i('other'), 'Atomic invite other', 'active'),
  (pg_temp.i('suspended'), 'Atomic invite suspended', 'suspended');
insert into auth.users (id, email, email_confirmed_at, aud, role)
select id, 'atomic-' || k || '@test.local', now(), 'authenticated', 'authenticated'
from invite_test_ids where k not in ('tenant','other','suspended');
update auth.users set email_confirmed_at = null where id = pg_temp.i('unverified');
update auth.users set banned_until = now() + interval '1 day' where id = pg_temp.i('banned');
insert into public.app_users (id, tenant_id, name, email, is_company_admin) values
  (pg_temp.i('admin'), pg_temp.i('tenant'), 'Inviter', 'atomic-admin@test.local', true),
  (pg_temp.i('conflict'), pg_temp.i('other'), 'Other tenant user', 'atomic-conflict@test.local', false),
  (pg_temp.i('legacy'), pg_temp.i('tenant'), 'Partial legacy user', 'atomic-legacy@test.local', false);
insert into public.tenant_modules (tenant_id, module) values
  (pg_temp.i('tenant'), 'hr'), (pg_temp.i('tenant'), 'procurement');
insert into public.staff_roles (tenant_id, user_id, module, role)
values (pg_temp.i('tenant'), pg_temp.i('legacy'), 'hr', 'manager');
insert into public.invitations (tenant_id, email, invited_by, role_bundle, modules_and_roles, finance_role, status)
select pg_temp.i('tenant'), 'atomic-' || k || '@test.local', pg_temp.i('admin'),
  case when k = 'company' then 'company_admin' else 'member' end,
  case when k = 'badgrant' then '[{"module":"hr","role":"member"},{"module":"not_a_real_module","role":"member"}]'::jsonb
       when k in ('legacy','activation_fail') then '[{"module":"hr","role":"member"}]'::jsonb else '[]'::jsonb end,
  case when k in ('member','activation_fail') then 'finance' end,
  case when k = 'revoked' then 'revoked' else 'pending' end
from unnest(array['company','member','revoked','conflict','badgrant','legacy','unverified','banned','activation_fail']) k;

-- Service-only RPC, independent of default ACLs and RLS.
do $$ begin
  if has_function_privilege('anon', 'public.accept_invitation_atomic(uuid)', 'execute')
     or has_function_privilege('authenticated', 'public.accept_invitation_atomic(uuid)', 'execute')
     or not has_function_privilege('service_role', 'public.accept_invitation_atomic(uuid)', 'execute') then
    raise exception 'Acceptance RPC grant boundary is wrong';
  end if;
end $$;

-- A company administrator receives all entitlements and finance; activation is atomic.
do $$ declare v jsonb; begin
  v := public.accept_invitation_atomic(pg_temp.i('company'));
  if v ->> 'role_bundle' <> 'company_admin' or jsonb_array_length(v -> 'modules_granted') <> 2 then
    raise exception 'Company admin result wrong: %', v;
  end if;
  if not (select is_company_admin from public.app_users where id = pg_temp.i('company'))
     or (select count(*) from public.staff_roles where user_id = pg_temp.i('company')) <> 2
     or (select count(*) from public.finance_team_members where user_id = pg_temp.i('company') and role = 'finance') <> 1
     or (select status from public.tenants where id = pg_temp.i('tenant')) <> 'active' then
    raise exception 'Company admin grants/activation incomplete';
  end if;
end $$;

-- An idempotent retry must not resurrect access subsequently removed by an admin.
delete from public.staff_roles where user_id = pg_temp.i('company');
do $$ declare v jsonb; begin
  v := public.accept_invitation_atomic(pg_temp.i('company'));
  if v ->> 'message' <> 'Invitation already accepted' or v ->> 'role_bundle' <> 'company_admin'
     or exists (select 1 from public.staff_roles where user_id = pg_temp.i('company')) then
    raise exception 'Retry restored access or lost routing metadata';
  end if;
end $$;

-- Finance-only member gets neither company-admin nor module privileges.
select public.accept_invitation_atomic(pg_temp.i('member'));
do $$ begin
  if (select is_company_admin from public.app_users where id = pg_temp.i('member'))
     or exists (select 1 from public.staff_roles where user_id = pg_temp.i('member'))
     or (select count(*) from public.finance_team_members where user_id = pg_temp.i('member')) <> 1 then
    raise exception 'Finance-only membership wrong';
  end if;
end $$;

-- Identity and invitation state failures grant nothing.
do $$ declare k text; begin
  foreach k in array array['revoked','unverified','banned'] loop
    begin
      perform public.accept_invitation_atomic(pg_temp.i(k));
      raise exception 'Unexpected acceptance for %', k;
    exception when no_data_found or insufficient_privilege then null; end;
    if exists (select 1 from public.app_users where id = pg_temp.i(k)) then
      raise exception 'Rejected identity received app_users row: %', k;
    end if;
  end loop;
end $$;

-- A known user from a different tenant is not an innocuous unique-violation retry.
do $$ begin
  begin
    perform public.accept_invitation_atomic(pg_temp.i('conflict'));
    raise exception 'Cross-tenant account accepted';
  exception when unique_violation then null; end;
  if (select tenant_id from public.app_users where id = pg_temp.i('conflict')) <> pg_temp.i('other')
     or exists (select 1 from public.finance_team_members where user_id = pg_temp.i('conflict')) then
    raise exception 'Cross-tenant conflict changed account';
  end if;
end $$;

-- A later grant error rolls back the earlier app_users and first module insertion.
do $$ begin
  begin
    perform public.accept_invitation_atomic(pg_temp.i('badgrant'));
    raise exception 'Invalid module accepted';
  exception when foreign_key_violation then null; end;
  if exists (select 1 from public.app_users where id = pg_temp.i('badgrant'))
     or exists (select 1 from public.staff_roles where user_id = pg_temp.i('badgrant'))
     or (select status from public.invitations where email = 'atomic-badgrant@test.local') <> 'pending' then
    raise exception 'Grant failure left partial state';
  end if;
end $$;

-- Conflicting partial legacy grants are not silently ignored or overwritten.
do $$ begin
  begin
    perform public.accept_invitation_atomic(pg_temp.i('legacy'));
    raise exception 'Conflicting role accepted';
  exception when unique_violation then null; end;
  if (select role from public.staff_roles where user_id = pg_temp.i('legacy')) <> 'manager' then
    raise exception 'Conflicting role was changed';
  end if;
end $$;

-- A suspended target is never activated.
update public.invitations set tenant_id = pg_temp.i('suspended') where email = 'atomic-unverified@test.local';
update auth.users set email_confirmed_at = now() where id = pg_temp.i('unverified');
do $$ begin
  begin
    perform public.accept_invitation_atomic(pg_temp.i('unverified'));
    raise exception 'Suspended tenant accepted';
  exception when insufficient_privilege then null; end;
end $$;

-- Fault injection at the LAST operation proves all preceding writes roll back.
update public.tenants set status = 'pending' where id = pg_temp.i('tenant');
create function pg_temp.reject_activation() returns trigger language plpgsql as $$
begin
  if new.id = pg_temp.i('tenant') and new.status = 'active' then
    raise exception 'activation fault' using errcode = 'check_violation';
  end if;
  return new;
end $$;
create trigger test_reject_activation before update on public.tenants
for each row execute function pg_temp.reject_activation();
do $$ begin
  begin
    perform public.accept_invitation_atomic(pg_temp.i('activation_fail'));
    raise exception 'Expected activation fault';
  exception when check_violation then null; end;
  if exists (select 1 from public.app_users where id = pg_temp.i('activation_fail'))
     or exists (select 1 from public.staff_roles where user_id = pg_temp.i('activation_fail'))
     or exists (select 1 from public.finance_team_members where user_id = pg_temp.i('activation_fail'))
     or (select status from public.invitations where email = 'atomic-activation_fail@test.local') <> 'pending' then
    raise exception 'Activation failure left partial grants or consumed invitation';
  end if;
end $$;
rollback;
