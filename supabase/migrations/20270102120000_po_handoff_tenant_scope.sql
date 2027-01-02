-- can_manage_po_handoff() answered true to a PO-access user of another tenant.
-- Its callers check the tenant first; this makes the helper safe on its own.
CREATE OR REPLACE FUNCTION public.can_manage_po_handoff(p_purchase_order_id uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_request_id uuid;
  v_selected_offer_submitter uuid;
  v_me uuid := public.effective_user_id();
begin
  select po.request_id into v_request_id
  from purchase_orders po
  join requests r on r.id = po.request_id
  where po.id = p_purchase_order_id
    and r.tenant_id = public.get_my_tenant_id();

  if v_request_id is null then
    return false;
  end if;

  select submitted_by into v_selected_offer_submitter
  from request_offers
  where request_id = v_request_id and is_selected
  limit 1;

  if v_selected_offer_submitter = v_me then
    return true;
  end if;

  return has_po_access();
end;
$function$;
