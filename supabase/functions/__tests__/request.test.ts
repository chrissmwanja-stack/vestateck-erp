import { describe, expect, it } from 'vitest';
import { escapeLikeLiteral, readJsonBody, RequestError, safeFileComponent } from '../_shared/request';

describe('shared request hardening', () => {
  it.each(['{broken', 'null', '[]', '42', '"text"'])('rejects %s with a client error', async (body) => {
    await expect(readJsonBody(new Request('https://example.test', { method: 'POST', body })))
      .rejects.toBeInstanceOf(RequestError);
  });
  it('returns a valid JSON object', async () => {
    await expect(readJsonBody(new Request('https://example.test', { method: 'POST', body: '{"name":"Acme"}' })))
      .resolves.toEqual({ name: 'Acme' });
  });
  it('escapes all LIKE metacharacters as literals', () => {
    expect(escapeLikeLiteral('100%_Co\\')).toBe('100\\%\\_Co\\\\');
  });
  it.each(['UAP/MV/2026/001', '../outside', '..\\outside', '\u0000control', ''])('keeps %s in one storage component', (name) => {
    const safe = safeFileComponent(name);
    expect(safe).not.toMatch(/[\\/\u0000-\u001f]/);
    expect(safe).not.toMatch(/^\./);
    expect(safe.length).toBeGreaterThan(0);
  });
});
