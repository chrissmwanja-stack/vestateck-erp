import type { Database, Tables } from '@erp-platform/shared';

export type Journal = Tables<'fin_manual_journals'>;
export type JournalLine = Tables<'fin_manual_journal_lines'>;
export type Approval = Tables<'fin_manual_journal_approvals'>;
export type Account = Pick<Tables<'gl_accounts'>, 'id' | 'account_code' | 'name' | 'is_control_account' | 'is_active'>;
export type QueueItem = Database['public']['Functions']['fin_manual_journals_awaiting_me']['Returns'][number];
export type Chain = Database['public']['Functions']['fin_manual_journal_chain_state_for_me']['Returns'][number];
export interface LineInput { key: string; account: string; debit: string; credit: string; description: string; sourceType: string; sourceId: string }
export interface DraftInput { date: string; purpose: string; reference: string; reason: string; lines: LineInput[] }
export const blankLine = (): LineInput => ({ key: crypto.randomUUID(), account: '', debit: '', credit: '', description: '', sourceType: '', sourceId: '' });
export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// Fixed decimal arithmetic: no Number rounding, exponent, negative, Infinity or NaN.
// This entry screen supports at most two decimal places and 12 integral digits.
export function cents(value: string): bigint | null {
  if (value === '') return 0n;
  if (!/^\d{1,12}(\.\d{1,2})?$/.test(value)) return null;
  const [whole, fraction = ''] = value.split('.');
  return BigInt(whole) * 100n + BigInt(fraction.padEnd(2, '0'));
}
export function validateDraft(draft: DraftInput, accounts: Account[], today: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.date) || Number.isNaN(Date.parse(draft.date)) || new Date(`${draft.date}T00:00:00Z`).toISOString().slice(0,10) !== draft.date || draft.date > today) return 'Choose a valid entry date, not in the future.';
  if (draft.purpose.trim().length < 10 || draft.purpose.trim().length > 2000) return 'Purpose must contain 10–2000 characters.';
  if (draft.reference.trim().length < 3 || draft.reference.trim().length > 240) return 'Reference must contain 3–240 characters.';
  if (draft.lines.length < 2 || draft.lines.length > 100) return 'Use between 2 and 100 lines.';
  let debit = 0n, credit = 0n;
  for (const [index, line] of draft.lines.entries()) {
    const account = accounts.find((a) => a.id === line.account);
    if (!account?.is_active) return `Line ${index + 1}: choose an active account.`;
    const dr = cents(line.debit), cr = cents(line.credit);
    if (dr === null || cr === null || !((dr > 0n && cr === 0n) || (cr > 0n && dr === 0n))) return `Line ${index + 1}: enter a positive debit OR credit, up to two decimal places (maximum 12 whole digits).`;
    if (account.is_control_account && (!line.sourceType.trim() || !UUID.test(line.sourceId))) return `Line ${index + 1}: a control account needs a source type and source UUID. The server verifies the open item belongs to this account and company.`;
    if (line.sourceId && !UUID.test(line.sourceId)) return `Line ${index + 1}: source ID must be a UUID.`;
    if (!!line.sourceId !== !!line.sourceType.trim()) return `Line ${index + 1}: provide both source type and source ID, or neither.`;
    debit += dr; credit += cr;
  }
  return debit > 0n && debit === credit ? null : 'Debits and credits must balance to a positive total.';
}
export function linePayload(lines: LineInput[]) {
  return lines.map((l) => ({ gl_account_id: l.account, debit: l.debit || '0', credit: l.credit || '0', description: l.description.trim() || null, subledger_source_type: l.sourceType.trim() || null, subledger_source_id: l.sourceId || null }));
}
export function inputFromJournal(row: Journal, lines: JournalLine[]): DraftInput {
  return { date: row.entry_date, purpose: row.purpose, reference: row.reference, reason: '', lines: lines.map((l) => ({ key: l.id, account: l.gl_account_id, debit: String(l.debit || ''), credit: String(l.credit || ''), description: l.description ?? '', sourceType: l.subledger_source_type ?? '', sourceId: l.subledger_source_id ?? '' })) };
}
export function failure(error: unknown): string {
  const message = error && typeof error === 'object' && 'message' in error ? String(error.message) : 'Request failed. Reload before retrying; check whether the previous request completed.';
  return message.replace(/^FIN_MANUAL_JOURNAL_[A-Z_]+:\s*/, '');
}
