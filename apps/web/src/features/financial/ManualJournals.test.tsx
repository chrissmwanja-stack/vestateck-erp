import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ManualJournals from './ManualJournals';

const mocks = vi.hoisted(() => ({ rpc: vi.fn(), from: vi.fn(), actor: 'maker' }));
vi.mock('../../lib/supabaseClient', () => ({ supabase: { rpc: mocks.rpc, from: mocks.from } }));
vi.mock('../../lib/authContext', () => ({ useAuth: () => ({ session: { user: { id: mocks.actor } } }) }));
vi.mock('../../lib/businessDate', () => ({ businessToday: () => '2026-12-05' }));
const base = { id: 'j1', tenant_id: 't1', entry_date: '2026-12-01', purpose: 'Accrue quarterly audit fees', reference: 'AUD-001', status: 'draft', approval_round: 1, currency: 'UGX', total_debit: 100, total_credit: 100, requested_by: 'maker', requested_at: '2026-12-01T10:00:00Z', updated_at: '2026-12-01T10:00:00Z', submitted_at: null, journal_entry_id: null, rejection_reason: null };
let row: typeof base;
let finance: boolean;
let queue: unknown[];
let history: unknown[];
let rpcError: Record<string, string>;
let queryError: string | null;
let writeDeferred: Promise<unknown> | null;
const accounts = [{ id: 'expense', account_code: '5000', name: 'Audit expense', is_active: true, is_control_account: false }, { id: 'revenue', account_code: '4100', name: 'Other revenue', is_active: true, is_control_account: false }];
const lines = [{ id: 'l1', journal_id: 'j1', gl_account_id: 'expense', line_no: 1, debit: 100, credit: 0 }, { id: 'l2', journal_id: 'j1', gl_account_id: 'revenue', line_no: 2, debit: 0, credit: 100 }];
function builder(table: string) {
  let single = false;
  const b = {
    select: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(), order: vi.fn().mockReturnThis(), range: vi.fn().mockReturnThis(), limit: vi.fn().mockReturnThis(),
    single: () => { single = true; return b; },
    then: (resolve: (r: { data: unknown; error: unknown }) => unknown) => {
      const data = table === 'fin_manual_journals' ? (single ? row : [row]) : table === 'fin_manual_journal_lines' ? lines : table === 'gl_accounts' ? accounts : history;
      return Promise.resolve({ data, error: queryError ? { message: queryError } : null }).then(resolve);
    },
  };
  return b;
}
beforeEach(() => {
  row = { ...base }; finance = true; queue = []; history = []; rpcError = {}; queryError = null; writeDeferred = null; mocks.actor = 'maker';
  mocks.rpc.mockReset(); mocks.from.mockReset(); mocks.from.mockImplementation(builder);
  mocks.rpc.mockImplementation(async (name: string) => {
    if (rpcError[name]) return { data: null, error: { message: rpcError[name] } };
    if (name === 'is_tenant_admin') return { data: false, error: null };
    if (name === 'is_finance_team_member') return { data: finance, error: null };
    if (name === 'get_my_tenant_id') return { data: 't1', error: null };
    if (name === 'fin_ledger_currency') return { data: 'UGX', error: null };
    if (name === 'fin_manual_journals_awaiting_me') return { data: queue, error: null };
    if (name === 'fin_manual_journal_chain_state_for_me') return { data: [{ next_level: 1, required_level: 2, next_role: 'manager', gap_levels: 0, complete: false }], error: null };
    if (writeDeferred) return writeDeferred;
    return { data: row, error: null };
  });
});
async function ready() { await waitFor(() => expect(screen.getByRole('button', { name: 'Refresh' })).toBeEnabled()); }
async function detail() { await ready(); await userEvent.click(screen.getByRole('button', { name: 'Open AUD-001' })); await screen.findByText('Journal detail: AUD-001'); }
async function confirm(action: string, note?: string) {
  await userEvent.click(screen.getByRole('button', { name: action }));
  const d=screen.getByRole('dialog');
  if (note) fireEvent.change(within(d).getByLabelText('Decision / action note'), { target: { value: note } });
  await userEvent.click(within(d).getByRole('button', { name: 'Confirm action' }));
}
describe('governed journal screen', () => {
  it('loads the tenant-RLS register and server queue', async () => { render(<ManualJournals />); await ready(); expect(screen.getByText('Journal register')).toBeVisible(); expect(mocks.rpc).toHaveBeenCalledWith('fin_manual_journals_awaiting_me'); expect(screen.getByText(/No journals currently eligible/)).toBeVisible(); });
  it('reads approval progress through the caller-scoped RPC, never the revoked tenant-id helper', async () => { render(<ManualJournals />); await detail(); expect(mocks.rpc).toHaveBeenCalledWith('fin_manual_journal_chain_state_for_me', { p_journal_id: 'j1' }); expect(mocks.rpc).not.toHaveBeenCalledWith('platform_manual_journal_chain_state', expect.anything()); });
  it('shows ledger currency as server-derived, not a selectable input', async () => { render(<ManualJournals />); await ready(); expect(screen.getByText(/Company ledger currency: UGX/)).toBeVisible(); expect(screen.queryByLabelText('Currency')).not.toBeInTheDocument(); });
  it('allows a configured non-finance checker to open and decide from the queue', async () => {
    finance=false; mocks.actor='manager'; row.status='pending_approval'; queue=[{ journal_id:'j1',purpose:row.purpose,currency:'UGX',amount:100,next_level:1,required_level:2,next_role:'manager' }];
    render(<ManualJournals />); await detail(); expect(screen.getByRole('button',{name:'New journal'})).toBeDisabled();expect(screen.getByRole('button',{name:'Approve current level'})).toBeEnabled();
    await confirm('Approve current level','Checked each line');
    await waitFor(() => expect(mocks.rpc).toHaveBeenCalledWith('fin_decide_manual_journal',{p_journal_id:'j1',p_decision:'approve',p_note:'Checked each line'}));
  });
  it('never offers self-approval even if a stale queue contains the maker', async () => { row.status='pending_approval'; queue=[{ journal_id:'j1' }]; render(<ManualJournals />); await detail();expect(screen.queryByRole('button',{name:'Approve current level'})).not.toBeInTheDocument();expect(screen.getByText(/You raised this journal/)).toBeVisible(); });
  it('does not offer decision buttons when the server queue does not authorize the caller', async () => { mocks.actor='other';row.status='pending_approval';render(<ManualJournals />);await detail();expect(screen.queryByRole('button',{name:'Approve current level'})).not.toBeInTheDocument(); });
  it('requires confirmation and uses the submit RPC, never a table write', async () => { render(<ManualJournals />);await detail();await confirm('Submit for approval');await waitFor(() => expect(mocks.rpc).toHaveBeenCalledWith('fin_submit_manual_journal',{p_journal_id:'j1'})); });
  it.each([['Withdraw journal','fin_withdraw_manual_journal'],['Reopen for correction','fin_reopen_manual_journal']])('requires a reason for %s', async (action,rpc) => {
    if (rpc==='fin_reopen_manual_journal') row.status='rejected';
    render(<ManualJournals />);await detail();await userEvent.click(screen.getByRole('button',{name:action}));const dialog=screen.getByRole('dialog');expect(within(dialog).getByRole('button',{name:'Confirm action'})).toBeDisabled();fireEvent.change(within(dialog).getByLabelText('Decision / action note'),{target:{value:'Correct accrual'}});await userEvent.click(within(dialog).getByRole('button',{name:'Confirm action'}));await waitFor(() => expect(mocks.rpc).toHaveBeenCalledWith(rpc,{p_journal_id:'j1',p_reason:'Correct accrual'}));
  });
  it('shows both rounds of decision history and exposes correction on a reopened draft', async () => { row.approval_round=2;history=[{id:'a1',round:1,level:1,decision:'approved',approver_id:'checker',required_role:'finance',comment:'Original approval'},{id:'a2',round:1,level:2,decision:'rejected',approver_id:'manager',comment:'Fix figures'}];render(<ManualJournals />);await detail();expect(screen.getByText(/Original approval/)).toBeVisible();expect(screen.getByRole('button',{name:'Correct draft'})).toBeEnabled(); });
  it('shows posted ledger linkage with no edit/decision actions', async () => { Object.assign(row,{status:'posted',journal_entry_id:'ledger-123',journal_no:'MJ-001'});render(<ManualJournals />);await detail();expect(screen.getByText(/Ledger entry: ledger-123/)).toBeVisible();expect(screen.queryByRole('button',{name:'Correct draft'})).not.toBeInTheDocument();expect(screen.queryByRole('button',{name:'Withdraw journal'})).not.toBeInTheDocument(); });
  it('fails closed if a capability call fails', async () => { rpcError.is_finance_team_member='Permission lookup failed';render(<ManualJournals />);await ready();expect(screen.getByRole('button',{name:'New journal'})).toBeDisabled();expect(screen.getByText('Permission lookup failed')).toBeVisible(); });
  it('surfaces state errors, reloads and does not automatically retry', async () => { rpcError.fin_submit_manual_journal='FIN_MANUAL_JOURNAL_STATE: already submitted';render(<ManualJournals />);await detail();await confirm('Submit for approval');await screen.findByText(/already submitted/);await waitFor(() => expect(mocks.rpc.mock.calls.filter(([n]) => n==='fin_submit_manual_journal')).toHaveLength(1));expect(screen.getByText(/No automatic retry was made/)).toBeVisible(); });
  it('saves edits with original timestamp and exact decimal strings', async () => { render(<ManualJournals />);await detail();await userEvent.click(screen.getByRole('button',{name:'Correct draft'}));const d=screen.getByRole('dialog');fireEvent.change(within(d).getByLabelText('Correction reason'),{target:{value:'Correct amount'}});fireEvent.change(within(d).getByLabelText('Debit 1'),{target:{value:'200.10'}});fireEvent.change(within(d).getByLabelText('Credit 2'),{target:{value:'200.10'}});await userEvent.click(within(d).getByRole('button',{name:'Save draft'}));await waitFor(() => expect(mocks.rpc).toHaveBeenCalledWith('fin_update_manual_journal',expect.objectContaining({p_journal_id:'j1',p_expected_updated_at:base.updated_at,p_reason:'Correct amount',p_lines:expect.arrayContaining([expect.objectContaining({debit:'200.10'})])}))); });
  it('keeps a failed draft editable but disables repeat save until closed and refreshed', async () => { rpcError.fin_update_manual_journal='FIN_MANUAL_JOURNAL_STALE: reload';render(<ManualJournals />);await detail();await userEvent.click(screen.getByRole('button',{name:'Correct draft'}));const d=screen.getByRole('dialog');fireEvent.change(within(d).getByLabelText('Correction reason'),{target:{value:'Correct amount'}});await userEvent.click(within(d).getByRole('button',{name:'Save draft'}));await screen.findByText(/Close and refresh before retrying/);expect(within(d).getByRole('button',{name:'Save draft'})).toBeDisabled();expect(within(d).getByRole('button',{name:'Cancel'})).toBeEnabled(); });
  it('creates a draft through the governed RPC and does not auto-submit', async () => {
    render(<ManualJournals />); await ready(); await userEvent.click(screen.getByRole('button',{name:'New journal'})); const d=screen.getByRole('dialog');
    fireEvent.change(within(d).getByLabelText('Purpose',{exact:true}),{target:{value:'Quarterly audit accrual'}});
    fireEvent.change(within(d).getByLabelText('Supporting reference'),{target:{value:'NEW-001'}});
    await userEvent.click(within(d).getByLabelText('Account 1')); await userEvent.click(screen.getByRole('option',{name:'5000 — Audit expense'}));
    await userEvent.click(within(d).getByLabelText('Account 2')); await userEvent.click(screen.getByRole('option',{name:'4100 — Other revenue'}));
    fireEvent.change(within(d).getByLabelText('Debit 1'),{target:{value:'123.45'}});
    fireEvent.change(within(d).getByLabelText('Credit 2'),{target:{value:'123.45'}});
    await userEvent.click(within(d).getByRole('button',{name:'Save draft'}));
    await waitFor(()=>expect(mocks.rpc).toHaveBeenCalledWith('fin_create_manual_journal',expect.objectContaining({p_reference:'NEW-001',p_lines:expect.arrayContaining([expect.objectContaining({debit:'123.45'})])})));
    expect(mocks.rpc.mock.calls.some(([n])=>n==='fin_submit_manual_journal')).toBe(false);
  });
  it('reject requires a meaningful reason and is not treated as approval', async () => {
    mocks.actor='checker';row.status='pending_approval';queue=[{journal_id:'j1'}];render(<ManualJournals />);await detail();
    await userEvent.click(screen.getByRole('button',{name:'Reject journal'}));const d=screen.getByRole('dialog');expect(within(d).getByRole('button',{name:'Confirm action'})).toBeDisabled();
    fireEvent.change(within(d).getByLabelText('Decision / action note'),{target:{value:'Incorrect account'}});await userEvent.click(within(d).getByRole('button',{name:'Confirm action'}));
    await waitFor(()=>expect(mocks.rpc).toHaveBeenCalledWith('fin_decide_manual_journal',{p_journal_id:'j1',p_decision:'reject',p_note:'Incorrect account'}));
  });
  it('blocks duplicate submit while an RPC is in flight', async () => { let resolve!: (r:unknown)=>void;writeDeferred=new Promise((r)=>{resolve=r;});render(<ManualJournals />);await detail();await confirm('Submit for approval');expect(screen.getByRole('button',{name:'Working…'})).toBeDisabled();expect(mocks.rpc.mock.calls.filter(([n])=>n==='fin_submit_manual_journal')).toHaveLength(1);resolve({data:row,error:null});await waitFor(()=>expect(screen.queryByRole('dialog')).not.toBeInTheDocument()); });
});
