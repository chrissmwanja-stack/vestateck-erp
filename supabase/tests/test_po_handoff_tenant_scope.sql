-- can_manage_po_handoff() must not answer for another tenant's purchase order.
begin;
do $$
declare
  ta uuid := gen_random_uuid(); tb uuid := gen_random_uuid();
  ua uuid := gen_random_uuid(); ub uuid := gen_random_uuid();
  sa uuid := gen_random_uuid(); sb uuid := gen_random_uuid();
  req uuid := gen_random_uuid(); po uuid := gen_random_uuid();
begin
  set local session_replication_role = replica;
  insert into tenants(id, name) values (ta, 'PO A'), (tb, 'PO B');
  insert into app_users(id, tenant_id, name, email) values
    (ua, ta, 'A', ua || '@test.local'), (ub, tb, 'B', ub || '@test.local');
  insert into workflow_stages(id, tenant_id, name, sequence_order, approver_role) values
    (sa, ta, 'Final', 1, 'approver'), (sb, tb, 'Final', 1, 'approver');
  insert into approval_assignments(tenant_id, user_id, workflow_stage_id) values (ta, ua, sa), (tb, ub, sb);
  insert into requests(id, tenant_id, requester_id, department_id, item_description, mr_number)
    values (req, ta, ua, gen_random_uuid(), 'Item', 'MR-PO-SCOPE');
  insert into purchase_orders(id, request_id, po_number, vendor_name, amount, generated_by)
    values (po, req, 'PO-SCOPE', 'Vendor', 1, ua);
  set local session_replication_role = origin;

  perform set_config('request.jwt.claims', json_build_object('sub', ua, 'role', 'authenticated')::text, true);
  if not can_manage_po_handoff(po) then raise exception 'FAIL: own tenant approver refused'; end if;

  perform set_config('request.jwt.claims', json_build_object('sub', ub, 'role', 'authenticated')::text, true);
  if not has_po_access() then raise exception 'FAIL: fixture, B should have PO access'; end if;
  if can_manage_po_handoff(po) then raise exception 'FAIL: other tenant can manage this PO'; end if;
end $$;
rollback;
