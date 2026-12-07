// Verify the session here, then perform ALL database onboarding changes in one
// service-only RPC. Browser payloads cannot choose an identity, tenant or grants.
// Deploy 20261205170000_atomic_invitation_acceptance before this function.
import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';
import { buildCorsHeaders } from '../_shared/cors.ts';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SUPABASE_ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY')!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

function jsonResponse(corsHeaders: HeadersInit, body: unknown, status: number) {
  return new Response(JSON.stringify(body), {
    status, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

serve(async (req) => {
  const corsHeaders = buildCorsHeaders(req);
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return jsonResponse(corsHeaders, { error: 'Method not allowed' }, 405);
  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) return jsonResponse(corsHeaders, { error: 'Missing Authorization header' }, 401);
    const userClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData, error: userError } = await userClient.auth.getUser();
    if (userError || !userData.user) {
      return jsonResponse(corsHeaders, { error: 'Invalid or expired session' }, 401);
    }
    if (!userData.user.email) {
      return jsonResponse(corsHeaders, { error: 'Authenticated user has no email' }, 400);
    }
    const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    const { data, error } = await admin.rpc('accept_invitation_atomic', { p_user_id: userData.user.id });
    if (error) {
      const status = error.code === 'P0002' ? 404
        : error.code === '42501' ? 403
        : error.code === '23505' || error.code === '40001' ? 409
        : error.code === '22023' ? 400 : 500;
      // Do not return raw constraint details/SQL context to clients.
      const message = status === 404 ? 'No pending invitation found for this email'
        : status === 403 ? 'This invitation or account is not available'
        : status === 409 ? 'Invitation or account changed; contact your administrator before retrying'
        : status === 400 ? 'Invitation contains invalid access grants; contact your administrator'
        : 'Could not complete invitation acceptance';
      return jsonResponse(corsHeaders, { error: message }, status);
    }
    if (!data) return jsonResponse(corsHeaders, { error: 'No acceptance result returned' }, 500);
    return jsonResponse(corsHeaders, data, 200);
  } catch {
    return jsonResponse(corsHeaders, { error: 'Could not complete invitation acceptance' }, 500);
  }
});
