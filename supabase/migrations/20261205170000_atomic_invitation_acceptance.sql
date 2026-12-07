-- Accept the database side of onboarding in ONE transaction. The Edge Function
-- verifies the session and passes only its user id; email/tenant/grants are read
-- here, never trusted from a browser payload. This RPC is service-role-only.
create function public.accept_invitation_atomic(p_user_id uuid) returns jsonb
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare
  v_auth auth.users%rowtype;
  v_inv public.invitations%rowtype;
  v_user public.app_users%rowtype;
  v_email text;
  v_tenant_status text;
  v_grant record;
  v_modules jsonb := '[]'::jsonb;
  v_finance text;
begin
  -- Serializes retries for the same identity, including calls that started
  -- before the first transaction committed. Revocation uses the invitation lock.
  select * into v_auth from auth.users where id = p_user_id for update;
  if not found or v_auth.email is null or v_auth.email_confirmed_at is null
     or v_auth.deleted_at is not null or v_auth.banned_until > now() then
    raise exception 'INVITATION_IDENTITY_REQUIRED: active verified identity required' using errcode = '42501';
  end if;
  v_email := lower(btrim(v_auth.email));

  select * into v_inv from public.invitations
   where email = v_email and status = 'pending'
   order by created_at desc, id desc limit 1 for update;

  if not found then
    -- Only an actually accepted invitation is an idempotent success. An
    -- unrelated/partially-created app_users row alone must not pass this check.
    select * into v_user from public.app_users where id = p_user_id;
    if found and lower(btrim(v_user.email)) = v_email then
      select * into v_inv from public.invitations
       where email = v_email and tenant_id = v_user.tenant_id and status = 'accepted'
       order by accepted_at desc nulls last, id desc limit 1;
      if found then
        if exists (select 1 from public.tenants where id = v_user.tenant_id and status = 'suspended') then
          raise exception 'INVITATION_TENANT_SUSPENDED' using errcode = '42501';
        end if;
        -- Do not re-grant roles on retry: an administrator may have removed
        -- access after acceptance. Return the same routing identity only.
        return jsonb_build_object('message', 'Invitation already accepted',
          'tenant_id', v_user.tenant_id, 'role_bundle', v_inv.role_bundle);
      end if;
    end if;
    raise exception 'INVITATION_NOT_PENDING: no pending invitation for this identity' using errcode = 'P0002';
  end if;

  -- Serialize tenant activation with concurrent accepts; do not activate a
  -- suspended tenant. Errors anywhere below roll every grant back.
  select status into v_tenant_status from public.tenants where id = v_inv.tenant_id for update;
  if not found or v_tenant_status = 'suspended' then
    raise exception 'INVITATION_TENANT_UNAVAILABLE' using errcode = '42501';
  end if;

  select * into v_user from public.app_users where id = p_user_id for update;
  if found then
    if v_user.tenant_id <> v_inv.tenant_id or lower(btrim(v_user.email)) <> v_email then
      raise exception 'INVITATION_ACCOUNT_CONFLICT: existing account belongs to a different tenant or email' using errcode = '23505';
    end if;
    -- A retry of an older partially-completed company-admin acceptance must
    -- finish the intended grant, but a member invite must never downgrade it.
    if v_inv.role_bundle = 'company_admin' and not v_user.is_company_admin then
      update public.app_users set is_company_admin = true where id = p_user_id;
    end if;
  else
    insert into public.app_users (id, tenant_id, email, name, is_company_admin)
    values (p_user_id, v_inv.tenant_id, v_email, split_part(v_email, '@', 1), v_inv.role_bundle = 'company_admin');
  end if;

  if v_inv.role_bundle = 'member'
     and jsonb_typeof(coalesce(v_inv.modules_and_roles, '[]'::jsonb)) <> 'array' then
    raise exception 'INVITATION_INVALID_GRANTS' using errcode = '22023';
  end if;

  for v_grant in
    select tm.module, 'admin'::text as role from public.tenant_modules tm
     where v_inv.role_bundle = 'company_admin' and tm.tenant_id = v_inv.tenant_id
    union all
    select elem ->> 'module', elem ->> 'role'
      from jsonb_array_elements(case when v_inv.role_bundle = 'member'
        then coalesce(v_inv.modules_and_roles, '[]'::jsonb) else '[]'::jsonb end) elem
  loop
    if v_grant.module is null or v_grant.role is null or v_grant.role not in ('admin', 'manager', 'member') then
      raise exception 'INVITATION_INVALID_GRANTS' using errcode = '22023';
    end if;
    insert into public.staff_roles (tenant_id, user_id, module, role)
    values (v_inv.tenant_id, p_user_id, v_grant.module, v_grant.role)
    on conflict (tenant_id, user_id, module) do nothing;
    if not exists (select 1 from public.staff_roles
      where tenant_id = v_inv.tenant_id and user_id = p_user_id
        and module = v_grant.module and role = v_grant.role) then
      raise exception 'INVITATION_ROLE_CONFLICT: existing grant differs from invitation' using errcode = '23505';
    end if;
    v_modules := v_modules || jsonb_build_array(v_grant.module);
  end loop;

  v_finance := case when v_inv.role_bundle = 'company_admin' then 'finance' else v_inv.finance_role end;
  if v_finance is not null then
    insert into public.finance_team_members (tenant_id, user_id, role)
    values (v_inv.tenant_id, p_user_id, v_finance)
    on conflict (tenant_id, user_id, role) do nothing;
  end if;

  update public.invitations set status = 'accepted', accepted_at = now()
   where id = v_inv.id and status = 'pending';
  if not found then
    raise exception 'INVITATION_STATE_CHANGED' using errcode = '40001';
  end if;
  update public.tenants set status = 'active' where id = v_inv.tenant_id and status = 'pending';

  return jsonb_build_object('tenant_id', v_inv.tenant_id, 'role_bundle', v_inv.role_bundle,
    'modules_granted', v_modules, 'finance_role_granted', v_finance);
end
$$;
revoke execute on function public.accept_invitation_atomic(uuid) from public, anon, authenticated;
grant execute on function public.accept_invitation_atomic(uuid) to service_role;

-- Use the SAME row lock as acceptance before checking state. Otherwise a revoke
-- can read pending, wait for acceptance, then overwrite accepted with revoked.
-- Authorization is unchanged; MFA work is deliberately out of this change.
create or replace function public.revoke_invitation(p_invitation_id uuid) returns void
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare
  v_invitation public.invitations%rowtype;
  v_caller_is_platform_admin boolean;
  v_caller_tenant_id uuid;
begin
  select * into v_invitation from public.invitations where id = p_invitation_id for update;
  if not found then raise exception 'Invitation not found'; end if;
  v_caller_is_platform_admin := public.is_platform_admin();
  v_caller_tenant_id := public.get_my_tenant_id();
  if not (v_caller_is_platform_admin or (
    v_invitation.role_bundle = 'member' and v_invitation.tenant_id = v_caller_tenant_id and public.is_tenant_admin()
  )) then raise exception 'Not authorized to revoke this invitation'; end if;
  if v_invitation.status <> 'pending' then
    raise exception 'Only pending invitations can be revoked (this one is %)', v_invitation.status;
  end if;
  update public.invitations set status = 'revoked' where id = p_invitation_id and status = 'pending';
  if v_caller_is_platform_admin then
    perform public.log_platform_event('invitation.revoke', v_invitation.tenant_id, 'invitation', p_invitation_id::text, null,
      jsonb_build_object('email', v_invitation.email, 'role_bundle', v_invitation.role_bundle, 'status', 'pending'),
      jsonb_build_object('status', 'revoked'));
  end if;
end
$$;
