-- The manual-journal screen (feat: governed manual journal interface) shows the approval
-- level on its detail panel and was calling platform_manual_journal_chain_state(tenant, journal)
-- straight from the browser. That helper was deliberately revoked from client roles in
-- 20261205140000, because it takes a tenant id and does no caller check (cross-tenant probe).
-- Result: "permission denied for function", the detail panel never rendered, and the
-- manual-journals E2E specs failed at "Journal detail: <reference>".
--
-- Do NOT re-grant the helper. Add a caller-scoped entry point instead: the tenant comes from
-- the caller's own session (get_my_tenant_id()), never from an argument, and a journal that
-- belongs to another company returns no rows, exactly like a journal that does not exist.
-- Visibility matches the fin_manual_journals SELECT policy (tenant-wide), and the same
-- derived values are already exposed to the caller by fin_manual_journals_awaiting_me().
--
-- Idempotent. Adds a function only; no existing grant is changed.
create or replace function public.fin_manual_journal_chain_state_for_me(p_journal_id uuid)
returns table (
  required_level  integer,
  approved_levels integer,
  next_level      integer,
  next_stage_id   uuid,
  next_role       text,
  complete        boolean,
  gap_levels      integer
)
language plpgsql stable security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_tenant uuid := public.get_my_tenant_id();
begin
  if v_tenant is null or p_journal_id is null then
    return;
  end if;
  if not exists (
    select 1 from public.fin_manual_journals j
     where j.id = p_journal_id and j.tenant_id = v_tenant
  ) then
    return;
  end if;
  return query
    select s.required_level, s.approved_levels, s.next_level, s.next_stage_id,
           s.next_role, s.complete, s.gap_levels
      from public.platform_manual_journal_chain_state(v_tenant, p_journal_id) s;
end $$;

revoke all on function public.fin_manual_journal_chain_state_for_me(uuid) from public, anon;
grant execute on function public.fin_manual_journal_chain_state_for_me(uuid) to authenticated;
