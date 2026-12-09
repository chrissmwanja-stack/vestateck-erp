-- Governed UI support: editable drafts without direct table writes, and a queue
-- matching the current decision function's rounds, finance override and fallback.
-- No decision/posting rule, RLS policy, maker-checker constraint or MFA change.
-- PostgreSQL numeric NaN compares equal to itself and greater than zero;
-- ordinary balance/positive CHECKs do not exclude it. Guard both existing
-- create and the new editor at the table boundary. Do not repair old figures:
-- an existing non-finite row must stop migration for explicit investigation.
do $$ begin
  if not exists(select 1 from pg_constraint where conrelid='public.fin_manual_journal_lines'::regclass and conname='fin_manual_journal_lines_finite') then
    alter table public.fin_manual_journal_lines add constraint fin_manual_journal_lines_finite
      check (debit not in ('NaN'::numeric,'Infinity'::numeric,'-Infinity'::numeric)
         and credit not in ('NaN'::numeric,'Infinity'::numeric,'-Infinity'::numeric));
  end if;
  if not exists(select 1 from pg_constraint where conrelid='public.fin_manual_journals'::regclass and conname='fin_manual_journals_finite') then
    alter table public.fin_manual_journals add constraint fin_manual_journals_finite
      check (total_debit not in ('NaN'::numeric,'Infinity'::numeric,'-Infinity'::numeric)
         and total_credit not in ('NaN'::numeric,'Infinity'::numeric,'-Infinity'::numeric));
  end if;
end $$;

create or replace function public.fin_update_manual_journal(
  p_journal_id uuid,
  p_expected_updated_at timestamptz,
  p_reason text,
  p_entry_date date,
  p_purpose text,
  p_reference text,
  p_lines jsonb
) returns public.fin_manual_journals
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_tenant uuid := public.get_my_tenant_id();
  v_row    public.fin_manual_journals%rowtype;
  v_line   jsonb;
  v_no     integer := 0;
  v_dr     numeric := 0;
  v_cr     numeric := 0;
  v_acct   public.gl_accounts%rowtype;
  v_before jsonb;
begin
  if v_tenant is null then
    raise exception 'FIN_MANUAL_JOURNAL_FORBIDDEN: no company in context' using errcode = '42501';
  end if;
  if not (public.is_tenant_admin() or public.is_finance_team_member('finance')) then
    raise exception 'FIN_MANUAL_JOURNAL_FORBIDDEN: writing a manual journal needs the finance role or company administration' using errcode = '42501';
  end if;
  select * into v_row from public.fin_manual_journals
   where id=p_journal_id and tenant_id=v_tenant for update;
  if not found then raise exception 'FIN_MANUAL_JOURNAL_NOT_FOUND: manual journal'; end if;
  if v_row.status <> 'draft' then raise exception 'FIN_MANUAL_JOURNAL_STATE: only a draft can be edited'; end if;
  if v_row.requested_by <> auth.uid() and not public.is_tenant_admin() then
    raise exception 'FIN_MANUAL_JOURNAL_FORBIDDEN: only the maker or company admin can edit' using errcode='42501';
  end if;
  if p_expected_updated_at is null or v_row.updated_at is distinct from p_expected_updated_at then
    raise exception 'FIN_MANUAL_JOURNAL_STALE: journal changed; reload before editing';
  end if;
  if length(btrim(coalesce(p_reason,''))) < 5 then
    raise exception 'FIN_MANUAL_JOURNAL_REASON: explain the correction';
  end if;
  v_before := to_jsonb(v_row) || jsonb_build_object('lines',
    (select jsonb_agg(to_jsonb(l) order by l.line_no) from public.fin_manual_journal_lines l where l.journal_id=v_row.id));
  if p_entry_date is null then
    raise exception 'FIN_MANUAL_JOURNAL_INPUT: an entry date is required';
  end if;
  if p_entry_date > public.ins_local_today() then
    raise exception 'FIN_MANUAL_JOURNAL_INPUT: a manual journal cannot be dated in the future (%). Post it on the day.', p_entry_date;
  end if;
  if p_lines is null or jsonb_typeof(p_lines) <> 'array' or jsonb_array_length(p_lines) < 2 or jsonb_array_length(p_lines) > 100 then
    raise exception 'FIN_MANUAL_JOURNAL_INPUT: a journal needs 2 to 100 lines';
  end if;
  if exists (select 1 from public.accounting_periods
              where tenant_id = v_tenant and status = 'closed'
                and p_entry_date between period_start and period_end) then
    raise exception 'FIN_MANUAL_JOURNAL_PERIOD: % falls in a closed accounting period', p_entry_date;
  end if;

  -- Parent lock serializes edit/submit/reopen; deletion and replacement are atomic.
  delete from public.fin_manual_journal_lines where journal_id=v_row.id;
  for v_line in select * from jsonb_array_elements(p_lines) loop
    v_no := v_no + 1;

    select * into v_acct from public.gl_accounts
     where id = (v_line ->> 'gl_account_id')::uuid and tenant_id = v_tenant;
    if not found then
      raise exception 'FIN_MANUAL_JOURNAL_ACCOUNT: line % names an account that is not in this company''s chart', v_no using errcode = '42501';
    end if;
    -- Refuse the obvious structural mistakes with a sentence rather than letting a
    -- posting fail later on a control total. gl_accounts has no header concept -- its
    -- columns are code, name, type, is_control_account and is_active -- so the check is
    -- the one the chart can actually support.
    -- A control account line is allowed only with a subledger reference; the reference is
    -- then checked for realness by fin_manual_journal_check_control_lines() once the lines
    -- are written. A blanket ban here contradicted that function and this pack's own §4,
    -- which says a named open item behind the line is exactly the evidence required --
    -- without a reference the line is refused below, before the totals are compared, so the
    -- 'name the item' case is still reported as FIN_MANUAL_JOURNAL_CONTROL and not as an
    -- unknown account.
    if v_acct.is_control_account
       and (nullif(btrim(coalesce(v_line ->> 'subledger_source_type', '')), '') is null
            or nullif(v_line ->> 'subledger_source_id', '') is null) then
      raise exception 'FIN_MANUAL_JOURNAL_CONTROL: line % posts to control account % (%) with no subledger reference. A control account is the total of its subledger, so a manual line on it makes the ledger disagree with the subledger with nothing to reconcile against. Name the open item this line belongs to.', v_no, v_acct.account_code, v_acct.name;
    end if;
    if not v_acct.is_active then
      raise exception 'FIN_MANUAL_JOURNAL_ACCOUNT: line % posts to % (%), which is inactive.', v_no, v_acct.account_code, v_acct.name;
    end if;

    v_dr := v_dr + coalesce((v_line ->> 'debit')::numeric, 0);
    v_cr := v_cr + coalesce((v_line ->> 'credit')::numeric, 0);

    insert into public.fin_manual_journal_lines
      (tenant_id, journal_id, line_no, gl_account_id, debit, credit, description,
       subledger_source_type, subledger_source_id)
    values
      (v_tenant, v_row.id, v_no, v_acct.id,
       coalesce((v_line ->> 'debit')::numeric, 0),
       coalesce((v_line ->> 'credit')::numeric, 0),
       nullif(btrim(coalesce(v_line ->> 'description', '')), ''),
       nullif(btrim(coalesce(v_line ->> 'subledger_source_type', '')), ''),
       nullif(v_line ->> 'subledger_source_id', '')::uuid);
  end loop;

  -- Unbalanced is refused here, at the point the person can fix it, rather than at the
  -- ledger's deferred trigger with a message about an entry id they have never seen.
  if v_dr <> v_cr or v_dr <= 0 then
    raise exception 'FIN_MANUAL_JOURNAL_UNBALANCED: debits total % and credits total %. Correct the lines (debit-credit = %).', v_dr, v_cr, v_dr - v_cr;
  end if;

  perform public.fin_manual_journal_check_control_lines(v_row.id);

  update public.fin_manual_journals
     set total_debit = v_dr, total_credit = v_cr, entry_date=p_entry_date,
         purpose=btrim(p_purpose), reference=btrim(p_reference)
   where id = v_row.id
  returning * into v_row;

  perform public.log_platform_event('fin.manual_journal.edited',v_tenant,
    'fin_manual_journal',v_row.id::text,btrim(p_reason),v_before,to_jsonb(v_row) || jsonb_build_object('lines',
      (select jsonb_agg(to_jsonb(l) order by l.line_no) from public.fin_manual_journal_lines l where l.journal_id=v_row.id)));
  return v_row;
end $$;

revoke all on function public.fin_update_manual_journal(uuid, timestamptz, text, date, text, text, jsonb) from public, anon;
grant execute on function public.fin_update_manual_journal(uuid, timestamptz, text, date, text, text, jsonb) to authenticated;


create or replace function public.fin_manual_journals_awaiting_me()
returns table (
  journal_id     uuid,
  journal_no     text,
  purpose        text,
  entry_date     date,
  currency       text,
  amount         numeric,
  required_level integer,
  approved_levels integer,
  next_level     integer,
  next_role      text,
  already_signed boolean
)
language plpgsql stable security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_tenant uuid := public.get_my_tenant_id();
begin
  if v_tenant is null then
    return;
  end if;

  return query
  select j.id, j.journal_no, j.purpose, j.entry_date, j.currency, j.total_debit,
         s.required_level, s.approved_levels, s.next_level, s.next_role,
         exists (select 1 from public.fin_manual_journal_approvals a
                  where a.journal_id = j.id and a.approver_id = auth.uid()
                    and a.round = j.approval_round and a.decision = 'approved')
    from public.fin_manual_journals j
    cross join lateral public.platform_manual_journal_chain_state(v_tenant, j.id) s
   where j.tenant_id = v_tenant
     and j.status = 'pending_approval'
     and j.requested_by <> auth.uid()
     and (
       (s.required_level = 0 and (public.is_tenant_admin() or public.is_finance_team_member('finance')))
       or
       (s.required_level > 0 and not s.complete and s.gap_levels=0 and s.next_role is not null
        and (public.is_tenant_admin() or public.is_finance_team_member('finance')
             or public.platform_user_holds_role(v_tenant,auth.uid(),s.next_role))
        and not exists (select 1 from public.fin_manual_journal_approvals a
          where a.journal_id=j.id and a.round=j.approval_round
            and a.approver_id=auth.uid() and a.decision='approved'))
     )
   order by j.submitted_at nulls last, j.id;
end $$;

revoke all on function public.fin_manual_journals_awaiting_me() from public, anon;
grant execute on function public.fin_manual_journals_awaiting_me() to authenticated;

select public.apply_tenant_read_only_guard();
