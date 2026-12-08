import { describe, expect, it } from 'vitest';
import { cents, linePayload, validateDraft, type Account, type DraftInput } from './model';
const accounts: Account[] = [{ id: 'expense', account_code: '5000', name: 'Expense', is_active: true, is_control_account: false }, { id: 'revenue', account_code: '4100', name: 'Revenue', is_active: true, is_control_account: false }];
const draft = (): DraftInput => ({ date: '2026-12-01', purpose: 'Quarterly audit accrual', reference: 'AUD-001', reason: '', lines: [{ key: '1', account: 'expense', debit: '0.10', credit: '', description: '', sourceType: '', sourceId: '' }, { key: '2', account: 'revenue', debit: '', credit: '0.10', description: '', sourceType: '', sourceId: '' }] });
describe('manual-journal decimal entry', () => {
  it.each(['-1', 'NaN', 'Infinity', '1e3', '0.001', '1000000000000', '1,000', ' 1'])('refuses %s', (v) => expect(cents(v)).toBeNull());
  it('preserves decimal totals exactly', () => { expect(cents('0.10')! + cents('0.20')!).toBe(cents('0.30')); expect(cents('999999999999.99')).toBe(99999999999999n); });
  it('accepts a balanced supported journal', () => expect(validateDraft(draft(), accounts, '2026-12-05')).toBeNull());
  it('refuses impossible dates and future dates', () => { for (const date of ['2026-02-30','2027-01-01','']) expect(validateDraft({ ...draft(), date }, accounts,'2026-12-05')).toMatch(/date/); });
  it('refuses imbalance, two sides, zero and inactive accounts', () => {
    const d=draft(); d.lines[0].debit='0.20'; expect(validateDraft(d,accounts,'2026-12-05')).toMatch(/balance/);
    d.lines[0].credit='1'; expect(validateDraft(d,accounts,'2026-12-05')).toMatch(/debit OR credit/);
    expect(validateDraft(draft(),accounts.map((a) => ({ ...a,is_active:false })),'2026-12-05')).toMatch(/active account/);
    d.lines.forEach((l) => { l.debit='';l.credit=''; }); expect(validateDraft(d,accounts,'2026-12-05')).toMatch(/positive/);
  });
  it('requires source pair and UUID for control accounts', () => {
    const a=accounts.map((x) => ({ ...x,is_control_account:true })); const d=draft();
    expect(validateDraft(d,a,'2026-12-05')).toMatch(/control account/);
    for (const l of d.lines) { l.sourceType='manual';l.sourceId='00000000-0000-0000-0000-000000000001'; }
    expect(validateDraft(d,a,'2026-12-05')).toBeNull();
  });
  it('sends decimal strings and exact source identifiers without tenant/actor fields', () => {
    const p=linePayload(draft().lines);expect(p[0].debit).toBe('0.10'); expect(p[0].credit).toBe('0');expect(p[0].subledger_source_id).toBeNull();expect(p[0]).not.toHaveProperty('tenant_id');
  });
});
