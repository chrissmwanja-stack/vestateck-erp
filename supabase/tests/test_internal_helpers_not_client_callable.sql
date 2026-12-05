-- The internal definer helpers revoked in 20261205120000 and 20261205140000 must not be
-- executable by anon/authenticated. Catalog-only: read-only, safe against prod.
do $$
declare
  v_bad text;
begin
  select string_agg(format('%s (%s)', p.oid::regprocedure, r.rolname), ', ')
    into v_bad
  from pg_proc p
  join pg_namespace n on n.oid = p.pronamespace
  cross join (values ('anon'), ('authenticated')) r(rolname)
  where n.nspname = 'public'
    and p.proname in (
      -- first pass, 20261205120000
      'acct_assert_reviewed', 'fin_manual_journal_check_control_lines',
      'ins_claim_contra_account', 'ins_opening_accepted_for',
      'ins_price_charges', 'ins_price_charges_for',
      -- second pass, 20261205140000
      'fin_audit_reversal_of', 'ins_share_basis', 'ins_statutory_enforcement',
      'platform_manual_journal_chain_state', 'platform_user_holds_role')
    and has_function_privilege(r.rolname, p.oid, 'execute');

  if v_bad is not null then
    raise exception 'internal helpers still client-callable: %', v_bad;
  end if;
  raise notice 'OK: internal helpers are not callable by anon/authenticated';
end
$$;