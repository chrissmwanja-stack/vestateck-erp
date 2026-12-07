-- The withdrawal RPC authorizes the maker, but assigned auth.uid() to decided_by.
-- The independent maker-checker CHECK then correctly refused the withdrawal (23514).
-- Withdrawal is not approval/rejection: preserve decision fields and record its own event.
-- No constraint, RLS, role, approval chain, round or posting privilege is relaxed.
create or replace function public.fin_withdraw_manual_journal(p_journal_id uuid, p_reason text)
returns public.fin_manual_journals
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_row public.fin_manual_journals%rowtype;
  v_before jsonb;
begin
  select * into v_row from public.fin_manual_journals
   where id = p_journal_id and tenant_id = public.get_my_tenant_id() for update;
  if not found then
    raise exception 'FIN_MANUAL_JOURNAL_NOT_FOUND: manual journal';
  end if;
  if v_row.status in ('posted', 'withdrawn', 'rejected') then
    raise exception 'FIN_MANUAL_JOURNAL_STATE: this journal is already %', v_row.status;
  end if;
  if v_row.requested_by <> auth.uid() and not public.is_tenant_admin() then
    raise exception 'FIN_MANUAL_JOURNAL_FORBIDDEN: only the person who raised it can withdraw it' using errcode = '42501';
  end if;
  if length(btrim(coalesce(p_reason, ''))) < 5 then
    raise exception 'FIN_MANUAL_JOURNAL_REASON: say why it is being withdrawn';
  end if;

  v_before := to_jsonb(v_row);
  update public.fin_manual_journals
     set status = 'withdrawn', rejection_reason = btrim(p_reason), updated_at = now()
   where id = v_row.id
  returning * into v_row;

  perform public.log_platform_event('fin.manual_journal.withdrawn', v_row.tenant_id,
    'fin_manual_journal', v_row.id::text, btrim(p_reason), v_before, to_jsonb(v_row));
  return v_row;
end $$;

revoke all on function public.fin_withdraw_manual_journal(uuid, text) from public, anon;
grant execute on function public.fin_withdraw_manual_journal(uuid, text) to authenticated;

comment on function public.fin_withdraw_manual_journal(uuid, text) is
  'Withdraws an unposted, non-rejected manual journal under its row lock. Maker or company admin only, with reason. Preserves checker decision fields; a separate withdrawal audit event records actor, reason and before/after. No ledger posting.';
