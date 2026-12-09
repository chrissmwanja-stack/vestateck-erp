-- SECURITY DEFINER exposure audit (report priority 3).
--
-- Lists every public SECURITY DEFINER function that anon, authenticated or
-- PUBLIC can EXECUTE, with signals for how risky that is. Derived purely
-- from PostgreSQL metadata; there is no hand-maintained function list except
-- the explicit allowlist below.
--
-- CI (foundation-checks.yml) FAILS when a row has risk = 'CRITICAL', i.e. a
-- client-executable definer function that takes a tenant id, is not a
-- read-only getter, and whose body never consults get_my_tenant_id(),
-- effective_user_id(), auth.uid(), is_platform_admin() or another permission
-- helper. It also FAILS on risk = 'ANON-EXPOSED': any non-trigger definer
-- function that `anon` (an unauthenticated caller) can EXECUTE and that is not
-- in the allowlist below. Postgres grants EXECUTE to PUBLIC on every new
-- function unless the migration revokes it, so a forgotten REVOKE shows up
-- here instead of in production. Everything else is printed for review.
--
-- HIGH rows with takes_tenant_id = true and has_guard = false are read-only
-- cross-tenant getters (a user of company A passes company B's id). They do not
-- fail CI by themselves, but CI prints them as ::warning:: annotations so they
-- are visible on the PR. ins_price_charges_for was in exactly this state until
-- 20261205120000. Fix with REVOKE, or add an assert_tenant_access() call.
--
-- Signals (all heuristic, from pg_proc.prosrc):
--   takes_tenant_id : an argument named like *tenant_id*
--   mutates         : body contains insert/update/delete/truncate/alter/drop
--   has_guard       : body references a tenant/identity/permission helper
--   trigger_fn      : returns trigger (cannot be called as an RPC anyway)

with fn as (
  select p.oid,
         p.proname,
         pg_get_function_identity_arguments(p.oid) as args,
         p.prorettype = 'pg_catalog.trigger'::regtype as trigger_fn,
         coalesce(pg_get_function_arguments(p.oid) ~* 'tenant_id', false) as takes_tenant_id,
         p.prosrc ~* '\m(insert\s+into|update\s+\S+\s+set|delete\s+from|truncate|alter\s|drop\s|execute\s+format)' as mutates,
         p.prosrc ~* '(get_my_tenant_id|effective_user_id|auth\.uid|is_platform_admin|require_platform_admin|has_module_role|can_access_finance|is_finance_team_member|is_company_admin|is_tenant_admin|is_hr_team_member|is_it_support|has_po_access|has_receipt_access|is_payroll_approver|platform_admin_bypass|platform_admin_mfa_gate|assert_tenant_access|auth\.role|current_user)' as has_guard,
         has_function_privilege('anon', p.oid, 'EXECUTE') as anon_exec,
         has_function_privilege('authenticated', p.oid, 'EXECUTE') as auth_exec
  from pg_proc p
  join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public'
    and p.prosecdef
    and p.prokind = 'f'
), allow(proname, args) as (
  -- Intentionally public / pure helpers. Keep this list tiny and justified.
  -- Matched on name AND argument list, so a new overload of an allowlisted
  -- name is not silently allowed.
  values ('health_check', ''), ('get_platform_branding', ''), ('keepalive_ping', '')
), known_open(proname) as (
  -- Confirmed gaps that cannot be fixed by a simple REVOKE and are tracked
  -- separately. Listed so CI stays green while they stay VISIBLE in the
  -- output as KNOWN-OPEN; remove an entry as soon as its fix ships.
  --   (empty) next_doc_number() was closed in
  --   20261001150000_close_next_doc_number_tenant_isolation.sql via
  --   assert_tenant_access(). Add new entries as: values ('fn_name')
  select null::text where false
)
select proname as function,
       args,
       anon_exec,
       auth_exec,
       mutates,
       takes_tenant_id,
       has_guard,
       trigger_fn,
       case
         when (proname, args) in (select proname, args from allow) then 'INTENDED'
         when proname in (select proname from known_open) then 'KNOWN-OPEN'
         when not (anon_exec or auth_exec) then 'INTERNAL'
         when trigger_fn then 'LOW (trigger fn)'
         when anon_exec then 'ANON-EXPOSED'
         when takes_tenant_id and mutates and not has_guard then 'CRITICAL'
         when takes_tenant_id and not has_guard then 'HIGH'
         when mutates and not has_guard then 'HIGH'
         else 'REVIEW'
       end as risk
from fn
where anon_exec or auth_exec
order by case
           when anon_exec and not trigger_fn and (proname, args) not in (select proname, args from allow) then 0
           when takes_tenant_id and mutates and not has_guard and not trigger_fn and (proname, args) not in (select proname, args from allow) and proname not in (select proname from known_open) then 0
           when (takes_tenant_id or mutates) and not has_guard and not trigger_fn then 1
           else 2
         end,
         proname;
