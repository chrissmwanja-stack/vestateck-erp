import { useState } from 'react';
import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { businessToday } from '../../../lib/businessDate';
import { blankLine, validateDraft, type Account, type DraftInput, type LineInput } from './model';

export default function JournalEditor({ initial, accounts, editing, busy, saveDisabled, error, onClose, onSave }: {
  initial: DraftInput; accounts: Account[]; editing: boolean; busy: boolean; saveDisabled: boolean; error: string | null;
  onClose: () => void; onSave: (draft: DraftInput) => void;
}) {
  const [draft, setDraft] = useState(initial);
  const problem = validateDraft(draft, accounts, businessToday());
  const changeLine = (key: string, patch: Partial<LineInput>) => setDraft((d) => ({ ...d, lines: d.lines.map((l) => l.key === key ? { ...l, ...patch } : l) }));
  return <Dialog open fullWidth maxWidth="lg" onClose={() => { if (!busy) onClose(); }}>
    <DialogTitle>{editing ? 'Correct draft journal' : 'New manual journal'}</DialogTitle>
    <DialogContent>
      <Stack spacing={2} sx={{ pt: 1 }}>
        <Alert severity="info">Amounts use the company ledger currency, not a selectable transaction currency. Saving a draft posts nothing. A different person must approve after submission.</Alert>
        {error && <Alert severity="error">{error}</Alert>}
        <TextField label="Entry date" type="date" value={draft.date} disabled={busy} InputLabelProps={{ shrink: true }} inputProps={{ max: businessToday() }} onChange={(e) => setDraft({ ...draft, date: e.target.value })} />
        <TextField label="Purpose" multiline value={draft.purpose} disabled={busy} onChange={(e) => setDraft({ ...draft, purpose: e.target.value })} />
        <TextField label="Supporting reference" value={draft.reference} disabled={busy} onChange={(e) => setDraft({ ...draft, reference: e.target.value })} />
        {editing && <TextField label="Correction reason" value={draft.reason} disabled={busy} helperText="At least five characters; recorded in the audit trail." onChange={(e) => setDraft({ ...draft, reason: e.target.value })} />}
        {draft.lines.map((line, index) => <Box key={line.key} component="fieldset" sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 1, p: 2 }}>
          <Typography component="legend">Line {index + 1}</Typography>
          <Stack spacing={1}>
            <TextField id={`journal-account-${index + 1}`} select label={`Account ${index + 1}`} value={line.account} disabled={busy} onChange={(e) => changeLine(line.key, { account: e.target.value })}>
              <MenuItem value="">Choose account</MenuItem>
              {accounts.map((a) => <MenuItem key={a.id} value={a.id} disabled={!a.is_active}>{a.account_code} — {a.name}{a.is_control_account ? ' (control)' : ''}{!a.is_active ? ' (inactive)' : ''}</MenuItem>)}
            </TextField>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
              <TextField label={`Debit ${index + 1}`} value={line.debit} disabled={busy} inputProps={{ inputMode: 'decimal' }} onChange={(e) => changeLine(line.key, { debit: e.target.value })} />
              <TextField label={`Credit ${index + 1}`} value={line.credit} disabled={busy} inputProps={{ inputMode: 'decimal' }} onChange={(e) => changeLine(line.key, { credit: e.target.value })} />
            </Stack>
            <TextField label={`Description ${index + 1}`} value={line.description} disabled={busy} onChange={(e) => changeLine(line.key, { description: e.target.value })} />
            <TextField label={`Subledger source type ${index + 1}`} value={line.sourceType} disabled={busy} helperText="Required for control accounts: use the open item's source_type (not its row ID)." onChange={(e) => changeLine(line.key, { sourceType: e.target.value })} />
            <TextField label={`Subledger source UUID ${index + 1}`} value={line.sourceId} disabled={busy} helperText="The open item's source_id; server checks company, role and account." onChange={(e) => changeLine(line.key, { sourceId: e.target.value })} />
            <Button disabled={busy || draft.lines.length <= 2} onClick={() => setDraft({ ...draft, lines: draft.lines.filter((l) => l.key !== line.key) })}>Remove line {index + 1}</Button>
          </Stack>
        </Box>)}
        <Button disabled={busy || draft.lines.length >= 100} onClick={() => setDraft({ ...draft, lines: [...draft.lines, blankLine()] })}>Add line</Button>
        {problem && <Alert severity="warning">{problem}</Alert>}
      </Stack>
    </DialogContent>
    <DialogActions>
      <Button disabled={busy} onClick={onClose}>Cancel</Button>
      <Button variant="contained" disabled={busy || saveDisabled || !!problem || (editing && draft.reason.trim().length < 5)} onClick={() => onSave(draft)}>{busy ? 'Saving…' : 'Save draft'}</Button>
    </DialogActions>
  </Dialog>;
}
