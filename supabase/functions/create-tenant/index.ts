// create-tenant
//
// Closes the gap flagged during invite-user: there's no RLS INSERT
// policy on `tenants` for authenticated users (only `tenants_select_own`
// exists), so tenant creation has to go through a service-role edge
// function rather than a direct client insert.
//
// This is the first half of the Companies console's "create tenant +
// invite first admin" action. It only creates the tenant; the caller is
// expected to follow up with a call to invite-user (role_bundle:
// 'company_admin') using the returned tenant_id.
//
// Authorization: caller must be a platform admin (app_users.is_platform_admin).
//
// Right after the tenant row is inserted, this also calls the
// seed_tenant_defaults(tenant_id, industry_template) RPC so the new
// tenant isn't an empty shell -- it gets its department list and the
// standard 7-stage approval workflow immediately. That RPC is called
// through the caller's own JWT (userClient), not the service-role
// client, because it re-checks is_platform_admin() internally via
// auth.uid() -- calling it with the service-role client would leave
// auth.uid() null and the RPC would reject itself.

import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';
import { buildCorsHeaders } from '../_shared/cors.ts';
import { readJsonBody, RequestError, escapeLikeLiteral } from '../_shared/request.ts';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SUPABASE_ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY')!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

interface CreateTenantBody {
  name: string;
  industry_template?: string;
}

function jsonResponse(corsHeaders: HeadersInit, body: unknown, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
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

    const body = await readJsonBody<CreateTenantBody>(req);
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    if (body.industry_template != null && typeof body.industry_template !== 'string') {
      throw new RequestError('industry_template must be a string');
    }
    if (!name) {
      return jsonResponse(corsHeaders, { error: 'name is required' }, 400);
    }

    const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // Any ACTIVE row in industry_templates is valid (templates are data now),
    // so a template saved in the admin UI can be used for a new company.
    // Omitted -> the registry's default template.
    let industryTemplate = body.industry_template?.trim();
    if (!industryTemplate) {
      const { data: def, error: defError } = await admin
        .from('industry_templates')
        .select('key')
        .eq('is_active', true)
        .eq('is_default', true)
        .maybeSingle();
      if (defError) return jsonResponse(corsHeaders, { error: defError.message }, 500);
      industryTemplate = def?.key ?? 'general';
    }

    // --- Authorization: platform admin only ---
    const { data: callerRow, error: callerError } = await admin
      .from('app_users')
      .select('is_platform_admin')
      .eq('id', callerId)
      .maybeSingle();

    if (callerError) return jsonResponse(corsHeaders, { error: callerError.message }, 500);
    if (!callerRow?.is_platform_admin) {
      return jsonResponse(corsHeaders, { error: 'Only platform admins can create tenants' }, 403);
    }

    // --- Template must exist and be active ---
    const { data: tpl, error: tplError } = await admin
      .from('industry_templates')
      .select('key')
      .eq('key', industryTemplate)
      .eq('is_active', true)
      .maybeSingle();
    if (tplError) return jsonResponse(corsHeaders, { error: tplError.message }, 500);
    if (!tpl) {
      const { data: all } = await admin
        .from('industry_templates')
        .select('key')
        .eq('is_active', true)
        .order('sort_order');
      return jsonResponse(corsHeaders,
        { error: `industry_template must be one of: ${(all ?? []).map((r: { key: string }) => r.key).join(', ')}` },
        400
      );
    }

    // --- Prevent obvious accidental duplicates ---
    const { data: existing, error: existingError } = await admin
      .from('tenants')
      .select('id')
      .ilike('name', escapeLikeLiteral(name))
      .limit(1)
      .maybeSingle();

    if (existingError) return jsonResponse(corsHeaders, { error: existingError.message }, 500);
    if (existing) {
      return jsonResponse(corsHeaders,
        { error: 'A tenant with this name already exists', tenant_id: existing.id },
        409
      );
    }

    // --- Create the tenant ---
    // This platform has no self-serve signup or billing -- every company
    // is onboarded by a platform admin against an annual invoice, and
    // access is granted/revoked manually (tenants.status), not by a
    // subscription clock. So a new company starts on plan='standard',
    // subscription_status='active' explicitly, rather than relying on
    // the column defaults (which used to leave it mislabeled as
    // plan='trial'/'trialing' until someone remembered to fix it on the
    // Company Detail screen).
    const { data: tenant, error: insertError } = await admin
      .from('tenants')
      .insert({
        name,
        industry_template: industryTemplate,
        created_by: callerId,
        status: 'pending',
        plan: 'standard',
        subscription_status: 'active',
      })
      .select('id, name, status')
      .single();

    if (insertError) return jsonResponse(corsHeaders, { error: insertError.message }, 500);

    // --- Seed departments + workflow_stages for the new tenant ---
    // Called with the caller's own JWT (userClient), see note above on
    // why the service-role client can't be used here. A failure here
    // doesn't roll back the tenant -- it's already been created and the
    // caller may have already committed to it in the UI -- but it's
    // surfaced distinctly from tenant creation so the platform admin
    // knows the company still needs its defaults seeded (retry is safe:
    // seed_tenant_defaults is idempotent and can be re-invoked).
    const { error: seedError } = await userClient.rpc('seed_tenant_defaults', {
      p_tenant_id: tenant.id,
      p_industry_template: industryTemplate,
    });

    if (seedError) {
      return jsonResponse(corsHeaders,
        {
          tenant,
          seed_warning: `Tenant was created but seeding default departments/workflow failed: ${seedError.message}`,
        },
        200
      );
    }

    return jsonResponse(corsHeaders, { tenant }, 200);
  } catch (err) {
    return jsonResponse(corsHeaders,
      { error: err instanceof Error ? err.message : 'Unexpected error' },
      err instanceof RequestError ? err.status : 500
    );
  }
});