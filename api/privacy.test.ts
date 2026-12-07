import { afterEach, describe, expect, it, vi } from 'vitest';
import clientErrors from './client-errors';
import cspReport from './csp-report';

function response() {
  const r = { status: (_code: number) => r, json: (_value: unknown) => {}, end: () => {} };
  return r;
}
afterEach(() => { vi.restoreAllMocks(); });

describe('collector defense in depth', () => {
  it('redacts credentials even from an old or forged client report', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    clientErrors({ method: 'POST', headers: { 'x-forwarded-for': 'privacy-test' }, body: {
      url: 'https://app.test/accept-invite?code=query-secret#access_token=fragment-secret',
      message: 'Authorization: Bearer bearer-secret',
      stack: 'https://app.test/source.js?token=stack-secret',
      extra: { refresh_token: 'nested-secret' },
    } }, response());
    expect(spy).toHaveBeenCalledOnce();
    const logged = String(spy.mock.calls[0][1]);
    for (const secret of ['query-secret','fragment-secret','bearer-secret','stack-secret','nested-secret']) {
      expect(logged).not.toContain(secret);
    }
    expect(JSON.parse(logged).url).toBe('https://app.test/accept-invite');
  });
  it('CSP reports do not reintroduce secret URL queries', () => {
    const spy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    cspReport({ method: 'POST', headers: { 'x-forwarded-for': 'privacy-csp' }, body: {
      'csp-report': {
        'document-uri': 'https://app.test/callback?token=doc-secret',
        'source-file': 'https://app.test/a.js#source-secret',
        'blocked-uri': 'https://blocked.test/path?token=blocked-secret',
      },
    } }, response());
    expect(spy).toHaveBeenCalledOnce();
    const logged = String(spy.mock.calls[0][1]);
    for (const secret of ['doc-secret','source-secret','blocked-secret']) expect(logged).not.toContain(secret);
  });
});
