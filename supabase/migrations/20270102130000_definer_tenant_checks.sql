-- 1. Three SECURITY DEFINER functions limited by tenant only when
--    current_user = 'authenticated'. Inside a definer function current_user is
--    the owner, so the tenant condition never applied.
-- 2. fin_audit_record() is an internal helper with no authorisation of its own.
--    Any signed-in user could write audit actor rows for any tenant.

CREATE OR REPLACE FUNCTION public.ins_cancellation_settlement_date(p_cancellation_id uuid)
 RETURNS date
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_tenant uuid := public.get_my_tenant_id();
  v_cxl    public.ins_policy_cancellations%rowtype;
  v_cash_sum date;
  v_posted   date;
begin
  select * into v_cxl from public.ins_policy_cancellations
   where id = p_cancellation_id and (auth.uid() is null or tenant_id = v_tenant);
  if not found then
    raise exception 'INS_NOT_FOUND: cancellation';
  end if;
  v_tenant := v_cxl.tenant_id;

  -- The latest cash movement that actually settled against this cancellation.
  --
  -- A cancellation produces TWO kinds of open item, and they do not share a
  -- source_type or even a source_id:
  --
  --   ins_cancellation_client_refund     source_id = the cancellation id
  --   ins_cancellation_insurer_recovery  source_id = an
  --                                      ins_cancellation_insurer_adjustments row
  --
  -- so matching on source_id alone would silently find only half the money. Both are
  -- matched here.
  --
  -- Each side of a cancellation can settle on its own date: the client refund clears
  -- when the money goes out, the insurer recovery when it comes in. The period is not
  -- complete until the LAST of the two has cleared, so this is a max() across both
  -- sides.
  --
  -- The date used is fin_settlements.settlement_date, which is the date the money
  -- moved. fin_allocations carries no date of its own -- it records which item a
  -- settlement paid, not when -- so there is nothing else to weigh.
  select max(s.settlement_date) into v_cash_sum
    from fin_open_items i
    join fin_allocations a on a.open_item_id = i.id
    join fin_settlements s on s.id = a.settlement_id
   where i.tenant_id = v_tenant
     and s.status <> 'void'
     and (
       (i.source_type = 'ins_cancellation_client_refund'
        and i.source_id = p_cancellation_id)
       or
       (i.source_type = 'ins_cancellation_insurer_recovery'
        and i.source_id in (select adj.id
                              from ins_cancellation_insurer_adjustments adj
                             where adj.cancellation_id = p_cancellation_id
                               and adj.tenant_id = v_tenant))
     );

  if v_cxl.status = 'posted' then
    v_posted := coalesce(v_cash_sum, v_cxl.posting_date);
  else
    -- Not posted yet: the best available statement of when it WILL settle is the
    -- cash that has already moved against it, falling back to today.
    v_posted := coalesce(v_cash_sum, public.ins_local_today());
  end if;

  if v_cxl.settlement_date is not null
     and v_cash_sum is not null
     and v_cxl.settlement_date is distinct from v_cash_sum then
    raise exception 'INS_CANCELLATION_SETTLEMENT_CONFLICT: cancellation % is recorded as settling on % but its cash settled on %. The money decides which period a cancellation falls in; correct the cash or record the reason before proceeding.',
      coalesce(v_cxl.cancellation_no, v_cxl.id::text), v_cxl.settlement_date, v_cash_sum;
  end if;

  return v_posted;
end $function$;

CREATE OR REPLACE FUNCTION public.ins_cancellation_dates(p_cancellation_id uuid)
 RETURNS TABLE(request_date date, effective_date date, settlement_date date, effective_is_backdated boolean, evidence_held boolean)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_cxl public.ins_policy_cancellations%rowtype;
begin
  select * into v_cxl from public.ins_policy_cancellations
   where id = p_cancellation_id and (auth.uid() is null or tenant_id = public.get_my_tenant_id());
  if not found then
    raise exception 'INS_NOT_FOUND: cancellation';
  end if;

  return query
  select (v_cxl.proposed_at at time zone 'Africa/Kampala')::date,
         v_cxl.effective_date,
         public.ins_cancellation_settlement_date(v_cxl.id),
         v_cxl.effective_date < (v_cxl.proposed_at at time zone 'Africa/Kampala')::date,
         exists (select 1 from public.ins_cancellation_date_evidence e
                  where e.cancellation_id = v_cxl.id and e.about_date = 'effective');
end $function$;

CREATE OR REPLACE FUNCTION public.ins_cancellation_effective_evidence_check(p_cancellation_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_cxl         public.ins_policy_cancellations%rowtype;
  v_request     date;
begin
  select * into v_cxl from public.ins_policy_cancellations
   where id = p_cancellation_id and (auth.uid() is null or tenant_id = public.get_my_tenant_id());
  if not found then
    raise exception 'INS_NOT_FOUND: cancellation';
  end if;

  v_request := (v_cxl.proposed_at at time zone 'Africa/Kampala')::date;

  if v_cxl.effective_date < v_request
     and not exists (select 1 from public.ins_cancellation_date_evidence e
                      where e.cancellation_id = v_cxl.id
                        and e.about_date = 'effective'
                        -- The evidence must itself pre-date the posting: notice the
                        -- company did not have is not notice.
                        and e.evidence_date <= public.ins_local_today()) then
    raise exception 'INS_CANCELLATION_BACKDATED_NO_EVIDENCE: cancellation % has an effective date of % but was requested on %. A backdated effective date needs the dated instruction or notice it rests on: record it with ins_record_cancellation_date_evidence() before submitting.',
      coalesce(v_cxl.cancellation_no, v_cxl.id::text), v_cxl.effective_date, v_request;
  end if;
end $function$;

revoke execute on function public.fin_audit_record(uuid, uuid, text, text, uuid) from public, anon, authenticated;
