import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Box, Button, Chip, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography } from '@mui/material';
import { useAuth } from '../../lib/authContext';
import { businessToday } from '../../lib/businessDate';
import { supabase } from '../../lib/supabaseClient';
import JournalEditor from './manual-journals/JournalEditor';
import { blankLine, failure, inputFromJournal, linePayload, type Account, type Approval, type Chain, type DraftInput, type Journal, type JournalLine, type QueueItem } from './manual-journals/model';

type Action = 'submit' | 'approve' | 'reject' | 'withdraw' | 'reopen';
const labels: Record<Action, string> = { submit: 'Submit for approval', approve: 'Approve current level', reject: 'Reject journal', withdraw: 'Withdraw journal', reopen: 'Reopen for correction' };
const statuses = ['all', 'draft', 'pending_approval', 'rejected', 'posted', 'withdrawn'];
const PAGE = 25;
interface Detail { journal: Journal; lines: JournalLine[]; approvals: Approval[]; chain: Chain | null }

export default function ManualJournals() {
  const { session } = useAuth();
  const user = session?.user.id;
  const [rows, setRows] = useState<Journal[]>([]);
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [canCreate, setCanCreate] = useState(false);
  const [admin, setAdmin] = useState(false);
  const [currency, setCurrency] = useState('');
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [detail, setDetail] = useState<Detail | null>(null);
  const [detailReady, setDetailReady] = useState(false);
  const [editor, setEditor] = useState<DraftInput | null>(null);
  const [editing, setEditing] = useState(false);
  const [editorError, setEditorError] = useState<string | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const [action, setAction] = useState<Action | null>(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);
  const generation = useRef(0);
  const detailGeneration = useRef(0);
  const identity = useRef(user);
  identity.current = user;

  const load = useCallback(async () => {
    const request = ++generation.current;
    setLoading(true); setCanCreate(false); setAdmin(false); setQueue([]);
    try {
      if (!user) throw new Error('Sign in to view journals.');
      let query = supabase.from('fin_manual_journals').select('*').order('created_at', { ascending: false }).order('id').range(page * PAGE, page * PAGE + PAGE - 1);
      if (filter !== 'all') query = query.eq('status', filter);
      const [register, waiting, isAdmin, finance, chart, tenant] = await Promise.all([
        query, supabase.rpc('fin_manual_journals_awaiting_me'), supabase.rpc('is_tenant_admin'),
        supabase.rpc('is_finance_team_member', { p_role: 'finance' }),
        supabase.from('gl_accounts').select('id,account_code,name,is_control_account,is_active').order('account_code').limit(1000),
        supabase.rpc('get_my_tenant_id'),
      ]);
      for (const result of [register, waiting, isAdmin, finance, chart, tenant]) if (result.error) throw result.error;
      if (!tenant.data) throw new Error('No company in context.');
      const ccy = await supabase.rpc('fin_ledger_currency', { p_tenant_id: tenant.data });
      if (ccy.error) throw ccy.error;
      if (request !== generation.current) return;
      setRows(register.data ?? []); setQueue(waiting.data ?? []); setAccounts(chart.data ?? []);
      setAdmin(isAdmin.data === true); setCanCreate(isAdmin.data === true || finance.data === true); setCurrency(ccy.data ?? '');
    } catch (e) {
      if (request === generation.current) { setRows([]); setQueue([]); setError(failure(e)); }
    } finally { if (request === generation.current) setLoading(false); }
  }, [user, page, filter]);

  const cancelRegister = useCallback(() => { generation.current++; }, []);
  const cancelDetail = useCallback(() => { detailGeneration.current++; }, []);
  useEffect(() => { setError(null); void load(); return cancelRegister; }, [load, cancelRegister]);
  useEffect(() => {
    setDetail(null); setDetailReady(false); setEditor(null); setAction(null); setError(null); setNotice(null);
    detailGeneration.current++;
    return cancelDetail;
  }, [user, cancelDetail]);

  const openDetail = async (id: string) => {
    const request = ++detailGeneration.current;
    const subject = identity.current;
    setDetail(null); setDetailReady(false);
    try {
      const [row, lines, approvals] = await Promise.all([
        supabase.from('fin_manual_journals').select('*').eq('id', id).single(),
        supabase.from('fin_manual_journal_lines').select('*').eq('journal_id', id).order('line_no'),
        supabase.from('fin_manual_journal_approvals').select('*').eq('journal_id', id).order('round').order('level').order('decided_at'),
      ]);
      for (const r of [row, lines, approvals]) if (r.error) throw r.error;
      if (!row.data) throw new Error('Journal no longer available.');
      const chain = await supabase.rpc('platform_manual_journal_chain_state', { p_tenant_id: row.data.tenant_id, p_journal_id: id });
      if (chain.error) throw chain.error;
      if (request !== detailGeneration.current || subject !== identity.current) return;
      setDetail({ journal: row.data, lines: lines.data ?? [], approvals: approvals.data ?? [], chain: chain.data?.[0] ?? null }); setDetailReady(true);
    } catch (e) { if (request === detailGeneration.current && subject === identity.current) setError(failure(e)); }
  };

  const lock = () => { if (inFlight.current) return false; inFlight.current = true; setBusy(true); return true; };
  const unlock = () => { inFlight.current = false; setBusy(false); };
  const save = async (draft: DraftInput) => {
    if (!lock()) return;
    const subject = identity.current;
    setEditorError(null); setError(null); setNotice(null);
    try {
      const data = { p_entry_date: draft.date, p_purpose: draft.purpose.trim(), p_reference: draft.reference.trim(), p_lines: linePayload(draft.lines) };
      const result = editing && detail
        ? await supabase.rpc('fin_update_manual_journal', { ...data, p_journal_id: detail.journal.id, p_expected_updated_at: detail.journal.updated_at, p_reason: draft.reason.trim() })
        : await supabase.rpc('fin_create_manual_journal', data);
      if (result.error) throw result.error;
      if (!result.data) throw new Error('No journal returned; refresh the register before retrying.');
      if (subject !== identity.current) return;
      setEditor(null); setNotice('Draft saved. No ledger posting has occurred.');
      await load(); await openDetail(result.data.id);
    } catch (e) {
      if (subject === identity.current) { setEditorError(`${failure(e)} Close and refresh before retrying; do not assume the write failed.`); setSaveFailed(true); }
    } finally { unlock(); }
  };
  const decide = async () => {
    if (!action || !detail || !lock()) return;
    const subject = identity.current, id = detail.journal.id;
    const requestedAction = action;
    setError(null); setNotice(null);
    try {
      const result = requestedAction === 'submit' ? await supabase.rpc('fin_submit_manual_journal', { p_journal_id: id })
        : requestedAction === 'withdraw' ? await supabase.rpc('fin_withdraw_manual_journal', { p_journal_id: id, p_reason: note.trim() })
        : requestedAction === 'reopen' ? await supabase.rpc('fin_reopen_manual_journal', { p_journal_id: id, p_reason: note.trim() })
        : await supabase.rpc('fin_decide_manual_journal', { p_journal_id: id, p_decision: requestedAction, p_note: note.trim() || 'Reviewed journal' });
      if (result.error) throw result.error;
      if (!result.data) throw new Error('No updated journal returned. Refresh and check the current state.');
      if (subject === identity.current) setNotice('Action completed. The journal below has been reloaded; only a posted status confirms ledger posting.');
    } catch (e) {
      if (subject === identity.current) setError(`${failure(e)} No automatic retry was made. Review the refreshed state before taking another action.`);
    } finally {
      if (subject === identity.current) { setAction(null); setDetailReady(false); await load(); await openDetail(id); }
      unlock();
    }
  };
  const journal = detail?.journal;
  const own = !!journal && (journal.requested_by === user || admin);
  const waiting = queue.find((q) => q.journal_id === journal?.id);
  const canDecide = journal?.status === 'pending_approval' && journal.requested_by !== user && !!waiting;
  const choose = (value: Action) => { setNote(''); setAction(value); };
  const edit = () => { if (!detail) return; setEditing(true); setEditor(inputFromJournal(detail.journal, detail.lines)); setEditorError(null); setSaveFailed(false); };

  return <Box>
    <Typography variant="h5" gutterBottom>Manual journals</Typography>
    <Typography sx={{ mb: 2 }}>Company ledger currency: {currency || 'loading…'}. Creation and approval are separate. Database permissions and approval configuration remain authoritative.</Typography>
    {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
    {notice && <Alert severity="success" sx={{ mb: 2 }}>{notice}</Alert>}
    <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
      <Button disabled={busy || loading} onClick={() => { setError(null); void load(); if (journal) void openDetail(journal.id); }}>Refresh</Button>
      <Button variant="contained" disabled={busy || loading || !canCreate} onClick={() => { setEditing(false); setEditorError(null); setSaveFailed(false); setEditor({ date: businessToday(), purpose: '', reference: '', reason: '', lines: [blankLine(), blankLine()] }); }}>New journal</Button>
    </Stack>
    {!canCreate && !loading && <Alert severity="info">Creating journals requires Finance or company administration. You may decide only the journals returned in your approval queue.</Alert>}
    <Typography variant="h6" sx={{ mt: 2 }}>Awaiting my approval</Typography>
    {loading ? <CircularProgress aria-label="Loading journals" /> : queue.length === 0 ? <Typography>No journals currently eligible for your approval.</Typography> : <Stack spacing={1}>
      {queue.map((q) => <Button key={q.journal_id} disabled={busy} onClick={() => void openDetail(q.journal_id)} sx={{ justifyContent: 'flex-start' }}>{q.purpose} — {q.currency} {q.amount} — level {q.next_level || 1} of {q.required_level || 1} ({q.next_role || 'finance / admin'})</Button>)}
    </Stack>}
    <Typography variant="h6" sx={{ mt: 3 }}>Journal register</Typography>
    <TextField select label="Status filter" value={filter} disabled={busy || loading} onChange={(e) => { setPage(0); setFilter(e.target.value); }} sx={{ my: 2, minWidth: 220 }}>{statuses.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}</TextField>
    <TableContainer><Table aria-label="Journal register"><TableHead><TableRow><TableCell>Reference / purpose</TableCell><TableCell>Date</TableCell><TableCell>Status / round</TableCell><TableCell>Total</TableCell><TableCell>Details</TableCell></TableRow></TableHead><TableBody>
      {rows.map((r) => <TableRow key={r.id}><TableCell>{r.reference}<br />{r.purpose}</TableCell><TableCell>{r.entry_date}</TableCell><TableCell>{r.status} / {r.approval_round}</TableCell><TableCell>{r.currency} {r.total_debit}</TableCell><TableCell><Button disabled={busy || loading} onClick={() => void openDetail(r.id)}>Open {r.reference}</Button></TableCell></TableRow>)}
    </TableBody></Table></TableContainer>
    {!loading && rows.length === 0 && <Typography>No journals on this page.</Typography>}
    <Stack direction="row" spacing={2} sx={{ mt: 1 }}><Button disabled={busy || loading || page === 0} onClick={() => setPage(page - 1)}>Previous</Button><Typography>Page {page + 1}</Typography><Button disabled={busy || loading || rows.length < PAGE} onClick={() => setPage(page + 1)}>Next</Button></Stack>
    {detail && <Box sx={{ mt: 3, border: '1px solid', borderColor: 'divider', p: 2 }}>
      <Typography variant="h6">Journal detail: {detail.journal.reference}</Typography>
      <Chip label={detail.journal.status} /><Typography>Round {detail.journal.approval_round}; {detail.journal.currency} {detail.journal.total_debit}. ID: {detail.journal.id}</Typography>
      <Typography>{detail.journal.purpose}</Typography>
      <Typography>Maker: {detail.journal.requested_by}. Requested: {detail.journal.requested_at}. Submitted: {detail.journal.submitted_at ?? 'not submitted'}.</Typography>
      <Typography>Current level: {detail.chain?.next_level || 1} of {detail.chain?.required_level || 1}; role: {detail.chain?.next_role || 'finance / admin'}.</Typography>
      {!!detail.chain?.gap_levels && <Alert severity="warning">Approval configuration has a gap. Ask the company administrator to configure every level; this screen cannot bypass it.</Alert>}
      {!!detail.chain?.required_level && !detail.chain.next_role && !detail.chain.complete && <Alert severity="warning">The next approval role is unconfigured. Ask the company administrator to correct the stage.</Alert>}
      {detail.journal.requested_by === user && <Alert severity="info">You raised this journal. You cannot approve or reject it, even as administrator.</Alert>}
      {detail.journal.rejection_reason && <Typography>Latest rejection / correction / withdrawal reason: {detail.journal.rejection_reason}</Typography>}
      {detail.journal.journal_entry_id && <Typography>Ledger entry: {detail.journal.journal_entry_id}; journal number: {detail.journal.journal_no}; posted: {detail.journal.posted_at}. Posted journals are immutable; corrections require the authorized reversal/adjustment process.</Typography>}
      <TableContainer><Table aria-label="Journal lines"><TableHead><TableRow><TableCell>Account</TableCell><TableCell>Debit</TableCell><TableCell>Credit</TableCell><TableCell>Description / subledger</TableCell></TableRow></TableHead><TableBody>{detail.lines.map((l) => <TableRow key={l.id}><TableCell>{accounts.find((a) => a.id === l.gl_account_id)?.account_code ?? l.gl_account_id}</TableCell><TableCell>{l.debit}</TableCell><TableCell>{l.credit}</TableCell><TableCell>{l.description}<br />{l.subledger_source_type} {l.subledger_source_id}</TableCell></TableRow>)}</TableBody></Table></TableContainer>
      <Typography variant="h6" sx={{ mt: 2 }}>Decision history — all rounds</Typography>
      {detail.approvals.length === 0 && <Typography>No decisions recorded.</Typography>}
      {detail.approvals.map((a) => <Typography key={a.id}>Round {a.round}, level {a.level}: {a.decision} by {a.approver_id} ({a.required_role || 'finance / admin'}), {a.decided_at} — {a.comment}</Typography>)}
      <Stack direction="row" flexWrap="wrap" gap={1} sx={{ mt: 2 }}>
        {own && detail.journal.status === 'draft' && <><Button disabled={busy || loading || !detailReady || !canCreate} onClick={edit}>Correct draft</Button><Button disabled={busy || loading || !detailReady} onClick={() => choose('submit')}>Submit for approval</Button></>}
        {own && detail.journal.status === 'rejected' && <Button disabled={busy || loading || !detailReady} onClick={() => choose('reopen')}>Reopen for correction</Button>}
        {own && ['draft', 'pending_approval'].includes(detail.journal.status) && <Button disabled={busy || loading || !detailReady} onClick={() => choose('withdraw')}>Withdraw journal</Button>}
        {canDecide && <><Button disabled={busy || loading || !detailReady} onClick={() => choose('approve')}>Approve current level</Button><Button disabled={busy || loading || !detailReady} onClick={() => choose('reject')}>Reject journal</Button></>}
      </Stack>
    </Box>}
    {editor && <JournalEditor initial={editor} accounts={accounts} editing={editing} busy={busy} saveDisabled={saveFailed} error={editorError} onClose={() => { setEditor(null); setEditorError(null); setSaveFailed(false); void load(); if (journal) void openDetail(journal.id); }} onSave={(d) => void save(d)} />}
    {action && <Dialog open onClose={() => { if (!busy) setAction(null); }} fullWidth maxWidth="sm"><DialogTitle>{labels[action]}</DialogTitle><DialogContent>
      <Alert severity="info">{action === 'approve' ? 'This signs the current level. The final required signature posts the journal immediately. Do not approve without reviewing every line.' : action === 'reopen' ? 'Reopening starts a new approval round. Earlier decisions remain in history and do not count toward the corrected journal.' : 'The server rechecks the current state and your authority. There is no automatic retry.'}</Alert>
      {action !== 'submit' && <TextField label="Decision / action note" fullWidth multiline value={note} disabled={busy} sx={{ mt: 2 }} helperText={['reject','withdraw','reopen'].includes(action) ? 'At least five characters required.' : 'Optional approval comment.'} onChange={(e) => setNote(e.target.value)} />}
    </DialogContent><DialogActions><Button disabled={busy} onClick={() => setAction(null)}>Cancel</Button><Button variant="contained" disabled={busy || (['reject','withdraw','reopen'].includes(action) && note.trim().length < 5)} onClick={() => void decide()}>{busy ? 'Working…' : 'Confirm action'}</Button></DialogActions></Dialog>}
  </Box>;
}
