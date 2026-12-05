-- Hardening, second pass of the 2026-12-05 definer-function audit (first pass:
-- 20261205120000). Five more SECURITY DEFINER helpers were executable by any
-- signed-in user (PostgREST RPC) although they take a tenant / user / journal /
-- policy id and do no caller check, so a user of company A could probe company B:
--   fin_audit_reversal_of(uuid, text, uuid)           which journal a settlement void reverses
--   ins_share_basis(uuid)                             settlement basis of any tenant's policy
--   ins_statutory_enforcement(uuid, date)             a tenant's statutory-charge enforcement setting
--   platform_manual_journal_chain_state(uuid, uuid)   approval progress of any tenant's manual journal
--   platform_user_holds_role(uuid, uuid, text)        whether any user holds a workflow role in any tenant
-- Read-only exposure (cross-tenant probing). None is called from the web app,
-- an edge function or a SQL test under a client role; no RLS policy, view,
-- trigger, default or constraint depends on them; every in-database caller is
-- itself SECURITY DEFINER, so it runs as the owner and does not need the
-- caller's grant. The public entry points that use them (fin_submit_manual_journal,
-- fin_decide_manual_journal, fin_manual_journals_awaiting_me,
-- ins_policy_financial_details, ...) are untouched and keep their own checks.
--
-- Deliberately NOT revoked: fin_ledger_currency(uuid). It only returns a
-- currency code, and fin_bank_reconciliation_position (SECURITY INVOKER) calls
-- it, so revoking would break that function for signed-in users.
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
        'fin_audit_reversal_of',
        'ins_share_basis',
        'ins_statutory_enforcement',
        'platform_manual_journal_chain_state',
        'platform_user_holds_role'
      )
  loop
    execute format('revoke execute on function %s from public, anon, authenticated', r.sig);
    execute format('grant execute on function %s to service_role', r.sig);
  end loop;
end
$$;