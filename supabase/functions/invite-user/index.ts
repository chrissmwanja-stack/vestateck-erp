// invite-user
//
// Step 1 of the onboarding invite chain (see session notes, section 5).
// Creates a pending `invitations` row and an auth.users row (via
// inviteUserByEmail), but deliberately does NOT create app_users /
// staff_roles yet — that happens in accept-invite, once the invited
// person has an authenticated session of their own.
//
// Authorization:
//   - role_bundle = 'company_admin' -> caller must be a platform admin
//     (app_users.is_platform_admin). Any tenant.
//   - role_bundle = 'member'        -> caller must be the tenant's company
//     admin (app_users.is_company_admin) WITHIN the tenant they're
//     inviting into. A module admin (staff_roles.role = 'admin') is not
//     enough. tenant_id in the request body must equal the caller's own
//     tenant_id.
//
// This mirrors the invitations table's RLS policies and revoke_invitation()
// (see 20261002054037_invitations_company_admin_only) — the RLS would block
// a mismatched insert anyway, but we check explicitly here so we can return
// a clear 403 instead of a generic Postgres RLS error.
//
// NOTE: this function assumes `tenant_id` already exists in `tenants`.
// Tenant creation (Companies console "create tenant" action) is a
// separate concern — there is currently no RLS INSERT policy on
// `tenants` for authenticated users, so that console screen will need
// either its own edge function or a platform-admin-scoped RLS policy
// before it can create tenants client-side. Not handled here.

import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';
import { buildCorsHeaders } from '../_shared/cors.ts';
import { readJsonBody, RequestError } from '../_shared/request.ts';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SUPABASE_ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY')!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
// Where the invite email's link lands. Point this at the Accept Invite
// screen once it exists, e.g. https://app.vestaportal.com/accept-invite
const ACCEPT_INVITE_URL = Deno.env.get('ACCEPT_INVITE_URL') ?? '';

const VALID_ROLES = ['admin', 'manager', 'member'] as const;
// Not a staff_roles module (platform_modules.tenant_entitled = false) -- finance access is a separate
// mechanism (finance_team_members / is_finance_team_member()), see
// 20260816_add_finance_role_to_invitations.
const VALID_FINANCE_ROLES = ['finance', 'cost_control'] as const;

interface ModuleRole {
  module: string;
  role: (typeof VALID_ROLES)[number];
}

interface InviteUserBody {
  email: string;
  tenant_id: string;
  role_bundle: 'company_admin' | 'member';
  modules_and_roles?: ModuleRole[];
  finance_role?: (typeof VALID_FINANCE_ROLES)[number] | null;
}

function jsonResponse(corsHeaders: HeadersInit, body: unknown, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function isValidModuleRoleArray(value: unknown, validModules: readonly string[]): value is ModuleRole[] {
  if (!Array.isArray(value) || value.length === 0) return false;
  return value.every(
    (v) =>
      v &&
      typeof v === 'object' &&
      validModules.includes((v as ModuleRole).module) &&
      VALID_ROLES.includes((v as ModuleRole).role)
  );
}

serve(async (req) => {
  const corsHeaders = buildCorsHeaders(req);

  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return jsonResponse(corsHeaders, { error: 'Missing Authorization header' }, 401);
    }

    const userClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData, error: userError } = await userClient.auth.getUser();
    if (userError || !userData.user) {
      return jsonResponse(corsHeaders, { error: 'Invalid or expired session' }, 401);
    }
    const callerId = userData.user.id;

    const body = await readJsonBody<InviteUserBody>(req);
    const { tenant_id, role_bundle } = body;
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';

    if (!email || typeof tenant_id !== 'string' || !tenant_id.trim() || typeof role_bundle !== 'string' || !role_bundle) {
      return jsonResponse(corsHeaders, { error: 'email, tenant_id, and role_bundle are required' }, 400);
    }
    if (!['company_admin', 'member'].includes(role_bundle)) {
      return jsonResponse(corsHeaders, { error: "role_bundle must be 'company_admin' or 'member'" }, 400);
    }

    // finance_role only applies to member invites -- company_admin gets
    // full 'finance' access implicitly (same treatment as modules_and_roles).
    // Computed before the modules_and_roles check below, since a
    // finance-only invite (no modules at all) is valid.
    let financeRole: (typeof VALID_FINANCE_ROLES)[number] | null = null;
    if (role_bundle === 'member' && body.finance_role != null) {
      if (!VALID_FINANCE_ROLES.includes(body.finance_role)) {
        return jsonResponse(corsHeaders,
          { error: "finance_role must be 'finance', 'cost_control', or omitted" },
          400
        );
      }
      financeRole = body.finance_role;
    }

    const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // Valid module keys come from the registry (platform_modules), not a
    // hard-coded list: active and tenant-entitled keys only.
    const { data: registryRows, error: registryError } = await admin
      .from('platform_modules')
      .select('key')
      .eq('is_active', true)
      .eq('tenant_entitled', true)
      .order('sort_order');
    if (registryError) return jsonResponse(corsHeaders, { error: registryError.message }, 500);
    const validModules = (registryRows ?? []).map((r: { key: string }) => r.key);

    let modulesAndRoles: ModuleRole[] | null = null;
    if (role_bundle === 'member') {
      const hasModules = Array.isArray(body.modules_and_roles) && body.modules_and_roles.length > 0;
      if (!hasModules && !financeRole) {
        return jsonResponse(corsHeaders,
          {
            error:
              'member invites need at least one module (module/role pairs) or a finance_role grant',
          },
          400
        );
      }
      if (hasModules && !isValidModuleRoleArray(body.modules_and_roles, validModules)) {
        return jsonResponse(corsHeaders,
          {
            error: `modules_and_roles must be a non-empty array of { module, role }, module in ${validModules.join('/')}, role in admin/manager/member`,
          },
          400
        );
      }
      modulesAndRoles = hasModules ? body.modules_and_roles! : [];
    }

    // --- Load caller's own app_users row (platform admin flag + tenant) ---
    const { data: callerRow, error: callerError } = await admin
      .from('app_users')
      .select('tenant_id, is_platform_admin, is_company_admin')
      .eq('id', callerId)
      .maybeSingle();

    if (callerError) return jsonResponse(corsHeaders, { error: callerError.message }, 500);
    if (!callerRow) {
      return jsonResponse(corsHeaders, { error: 'Caller has no app_users record' }, 403);
    }

    // --- Resolve caller's effective tenant ---
    // Mirrors get_my_tenant_id(): a platform admin impersonating a company
    // is acting on that company's tenant, not their own home tenant. Without
    // this, callerRow.tenant_id is always the platform tenant during
    // impersonation and every member invite gets rejected.
    let effectiveTenantId = callerRow.tenant_id;
    if (callerRow.is_platform_admin) {
      const { data: impersonation } = await admin
        .from('impersonation_sessions')
        .select('tenant_id')
        .eq('platform_admin_id', callerId)
        .is('ended_at', null)
        .gt('started_at', new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString())
        .limit(1)
        .maybeSingle();
      if (impersonation?.tenant_id) {
        effectiveTenantId = impersonation.tenant_id;
      }
    }

    // --- Authorization ---
    if (role_bundle === 'company_admin') {
      if (!callerRow.is_platform_admin) {
        return jsonResponse(corsHeaders,
          { error: 'Only platform admins can invite a company admin' },
          403
        );
      }
    } else if (callerRow.is_platform_admin) {
      // Platform admins get full access to every module while impersonating
      // a tenant -- they don't need a staff_roles admin row in that company
      // to manage it. Still scoped to the tenant they're actually acting on.
      if (tenant_id !== effectiveTenantId) {
        return jsonResponse(corsHeaders,
          { error: 'You can only invite members into the tenant you are currently viewing' },
          403
        );
      }
    } else {
      // member invite: caller must be the tenant's company admin, and
      // only within their own tenant. Previously this checked for *any*
      // staff_roles admin row, which let a single-module admin (e.g.
      // HR-only) invite members into any module -- including finance,
      // which they had no business granting. is_company_admin (set by
      // accept-invite when a company_admin-bundle invite is accepted) is
      // the durable, unambiguous signal for "the actual company admin";
      // see 20260817125405_add_is_company_admin_flag.
      if (tenant_id !== effectiveTenantId) {
        return jsonResponse(corsHeaders,
          { error: 'You can only invite members into your own tenant' },
          403
        );
      }
      if (!callerRow.is_company_admin) {
        return jsonResponse(corsHeaders,
          { error: 'Only your company admin can invite team members' },
          403
        );
      }
    }

    // --- Confirm the tenant exists ---
    const { data: tenant, error: tenantError } = await admin
      .from('tenants')
      .select('id, status')
      .eq('id', tenant_id)
      .maybeSingle();

    if (tenantError) return jsonResponse(corsHeaders, { error: tenantError.message }, 500);
    if (!tenant) {
      return jsonResponse(corsHeaders, { error: 'tenant_id does not exist' }, 404);
    }
    if (tenant.status === 'suspended') {
      return jsonResponse(corsHeaders, { error: 'Cannot invite into a suspended tenant' }, 400);
    }

    // --- Insert the pending invitation row ---
    const { data: invitation, error: insertError } = await admin
      .from('invitations')
      .insert({
        tenant_id,
        email: email.toLowerCase().trim(),
        invited_by: callerId,
        role_bundle,
        modules_and_roles: modulesAndRoles,
        finance_role: financeRole,
        status: 'pending',
      })
      .select('id')
      .single();

    if (insertError) {
      // Unique constraint is (tenant_id, email, status) — a duplicate
      // here means there's already a pending invite for this person.
      if (insertError.code === '23505') {
        return jsonResponse(corsHeaders,
          { error: 'A pending invitation already exists for this email in this tenant' },
          409
        );
      }
      return jsonResponse(corsHeaders, { error: insertError.message }, 500);
    }

    // --- Create the auth.users row and send the invite email ---
    const { data: authInvite, error: authError } = await admin.auth.admin.inviteUserByEmail(
      email,
      {
        redirectTo: ACCEPT_INVITE_URL || undefined,
        data: { invitation_id: invitation.id, tenant_id },
      }
    );

    if (authError) {
      // Roll back the invitations row so a retry doesn't hit the unique
      // constraint on a dead invite.
      await admin.from('invitations').delete().eq('id', invitation.id);
      // GoTrue answers 422 `email_exists` when the address already has an
      // account. One auth user maps to exactly one tenant (app_users.id), so
      // that is a conflict the caller must resolve with a different email --
      // not a server fault.
      const code = (authError as { code?: string }).code;
      if (code === 'email_exists' || authError.status === 422) {
        return jsonResponse(corsHeaders,
          {
            error:
              'This email already has an account on the platform. Use a different email address for this invite.',
            code: 'email_exists',
          },
          409
        );
      }
      return jsonResponse(corsHeaders, { error: authError.message }, 500);
    }

    return jsonResponse(corsHeaders,
      {
        invitation_id: invitation.id,
        auth_user_id: authInvite.user?.id ?? null,
        email,
        tenant_id,
        role_bundle,
      },
      200
    );
  } catch (err) {
    return jsonResponse(corsHeaders,
      { error: err instanceof Error ? err.message : 'Unexpected error' },
      err instanceof RequestError ? err.status : 500
    );
  }
});