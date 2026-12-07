// resend-invite
//
// Re-sends the invite email for a pending or expired invitation.
//
// Relies on Supabase Auth's invite endpoint being idempotent for
// unconfirmed users: calling inviteUserByEmail again for an email that
// already has an unconfirmed auth.users row (created by the original
// invite-user call) resends the invite rather than erroring. If a
// person already confirmed an account with that email some other way,
// this will fail with Supabase's "already registered" error, which gets
// surfaced as-is -- that's a real conflict the admin needs to know about,
// not something to paper over.
//
// Authorization mirrors invite-user / revoke_invitation (20261002054037):
// platform admins can resend anything (no impersonation needed); the tenant's COMPANY admin
// (app_users.is_company_admin) can resend 'member' invites in their own
// tenant only. A module admin (staff_roles.role = 'admin') who is not a
// company admin cannot -- resending also flips an expired invitation back
// to pending using the service role, so it is as sensitive as creating one.

import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';
import { buildCorsHeaders } from '../_shared/cors.ts';
import { readJsonBody, RequestError } from '../_shared/request.ts';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SUPABASE_ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY')!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const ACCEPT_INVITE_URL = Deno.env.get('ACCEPT_INVITE_URL') ?? '';

interface ResendInviteBody {
  invitation_id: string;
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

    const body = await readJsonBody<ResendInviteBody>(req);
    if (typeof body.invitation_id !== 'string' || !body.invitation_id.trim()) {
      return jsonResponse(corsHeaders, { error: 'invitation_id is required' }, 400);
    }

    const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // --- Authorization (same shape as invite-user) ---
    const { data: callerRow, error: callerError } = await admin
      .from('app_users')
      .select('tenant_id, is_platform_admin, is_company_admin')
      .eq('id', callerId)
      .maybeSingle();

    if (callerError) return jsonResponse(corsHeaders, { error: callerError.message }, 500);
    if (!callerRow) return jsonResponse(corsHeaders, { error: 'Caller has no app_users record' }, 403);

    // An ordinary module/member user may not probe any invitation id.
    if (!callerRow.is_platform_admin && !callerRow.is_company_admin) {
      return jsonResponse(corsHeaders, { error: 'Only a company admin can resend team member invites' }, 403);
    }

    let invitationQuery = admin.from('invitations')
      .select('id, tenant_id, email, role_bundle, status')
      .eq('id', body.invitation_id);
    if (!callerRow.is_platform_admin) {
      invitationQuery = invitationQuery.eq('tenant_id', callerRow.tenant_id).eq('role_bundle', 'member');
    }
    const { data: invitation, error: inviteError } = await invitationQuery.maybeSingle();

    if (inviteError) return jsonResponse(corsHeaders, { error: inviteError.message }, 500);
    if (!invitation) return jsonResponse(corsHeaders, { error: 'Invitation not found' }, 404);

    if (callerRow.is_platform_admin) {
      // Platform admins can resend any pending/expired invitation, with or
      // without an active impersonation session. Resending only re-mails an
      // address that was already invited into the invitation's own tenant, so
      // it grants nothing new. (invite-user is stricter -- it creates access
      // -- and requires the platform admin to be viewing the target tenant.)
    } else if (invitation.role_bundle === 'company_admin') {
      return jsonResponse(corsHeaders, { error: 'Only platform admins can resend a company admin invite' }, 403);
    } else {
      if (invitation.tenant_id !== callerRow.tenant_id) {
        return jsonResponse(corsHeaders, { error: 'You can only resend invites within your own tenant' }, 403);
      }
      if (!callerRow.is_company_admin) {
        return jsonResponse(corsHeaders, { error: 'Only a company admin can resend team member invites' }, 403);
      }
    }

    if (!['pending', 'expired'].includes(invitation.status)) {
      return jsonResponse(corsHeaders,
        { error: `Only pending or expired invitations can be resent (this one is ${invitation.status})` },
        400
      );
    }

    // --- Resend ---
    const { error: authError } = await admin.auth.admin.inviteUserByEmail(invitation.email, {
      redirectTo: ACCEPT_INVITE_URL || undefined,
      data: { invitation_id: invitation.id, tenant_id: invitation.tenant_id },
    });

    if (authError) {
      const code = (authError as { code?: string }).code;
      if (code === 'email_exists' || authError.status === 422) {
        return jsonResponse(corsHeaders,
          {
            error:
              'This email already has an account on the platform, so the invite cannot be resent. Revoke it and invite a different email.',
            code: 'email_exists',
          },
          409
        );
      }
      return jsonResponse(corsHeaders, { error: authError.message }, 500);
    }

    // If it had been marked expired, resending makes it pending again.
    if (invitation.status !== 'pending') {
      const { data: reactivated, error: reactivateError } = await admin.from('invitations')
        .update({ status: 'pending' }).eq('id', invitation.id).eq('status', 'expired')
        .select('id').maybeSingle();
      if (reactivateError) return jsonResponse(corsHeaders, { error: reactivateError.message }, 500);
      if (!reactivated) return jsonResponse(corsHeaders, { error: 'Invitation changed; reload before retrying' }, 409);
    }

    return jsonResponse(corsHeaders, { invitation_id: invitation.id, email: invitation.email }, 200);
  } catch (err) {
    return jsonResponse(corsHeaders,
      { error: err instanceof Error ? err.message : 'Unexpected error' },
      err instanceof RequestError ? err.status : 500
    );
  }
});