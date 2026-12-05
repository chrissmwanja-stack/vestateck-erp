-- Hardening: six SECURITY DEFINER helpers were executable by any signed-in user
-- (PostgREST RPC) although they take a tenant / journal id as an argument and do
-- no caller check, so a user of company A could probe company B:
--   acct_assert_reviewed(p_key, p_on)               accounting-setting state
--   fin_manual_journal_check_control_lines(uuid)    existence/lines of any tenant's manual journal
--   ins_claim_contra_account(p_tenant_id)           a tenant's write-off GL account id
--   ins_opening_accepted_for(p_tenant)              a tenant's opening-acceptance state
--   ins_price_charges(p_tenant_id, ...)             pricing from a tenant's charge catalogue
--   ins_price_charges_for(p_tenant_id, ...)         same, jsonb form
-- Found in the 2026-12-05 definer-function audit. None is called from the web app
-- (no .rpc() reference); every in-database caller is itself SECURITY DEFINER, so it
-- runs as the owner and does not need the caller's grant. The public entry points
-- (ins_create_policy, ins_bind_policy, fin_submit_manual_journal, ...) are
-- untouched and keep their own can_*() checks.
--
-- Idempotent and safe to apply live: it only removes EXECUTE from PUBLIC, anon and
-- authenticated. postgres/service_role keep access.
do $$
declare
  r record;
begin
  for r in
    select p.oid::regprocedure as sig
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.proname in (
        'acct_assert_reviewed',
        'fin_manual_journal_check_control_lines',
        'ins_claim_contra_account',
        'ins_opening_accepted_for',
        'ins_price_charges',
        'ins_price_charges_for'
      )
  loop
    execute format('revoke execute on function %s from public, anon, authenticated', r.sig);
    execute format('grant execute on function %s to service_role', r.sig);
  end loop;
end
$$;