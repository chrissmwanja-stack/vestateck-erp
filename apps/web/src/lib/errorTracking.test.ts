import { afterEach, describe, expect, it, vi } from 'vitest';
import { redactTelemetry, telemetryUrl } from '@erp-platform/shared';
import { reportError } from './errorTracking';

afterEach(() => { vi.unstubAllGlobals(); });

describe('telemetry privacy', () => {
  it('drops query, fragment and URL credentials', () => {
    expect(telemetryUrl('https://user:pass@example.com/accept-invite?code=secret#access_token=private'))
      .toBe('https://example.com/accept-invite');
    expect(telemetryUrl('/page?token=x#y')).toBe('/page');
    expect(telemetryUrl('javascript:private')).toBe('[redacted-url]');
    expect(telemetryUrl('not a url with private contents')).toBe('[redacted-url]');
  });
  it('redacts nested credential keys, bearer tokens and URL parameters in text', () => {
    const result = JSON.stringify(redactTelemetry({
      access_token: 'access-secret', nested: { refreshToken: 'refresh-secret', password: 'password-secret' },
      text: 'Bearer bearer-secret at https://example.com/x?token=url-secret#fragment-secret',
      code: 'permission_denied',
    }));
    for (const secret of ['access-secret','refresh-secret','password-secret','bearer-secret','url-secret','fragment-secret']) {
      expect(result).not.toContain(secret);
    }
    expect(result).toContain('permission_denied');
  });
  it('redacts credentials embedded in JSON error strings', () => {
    const value = String(redactTelemetry('{"refresh_token":"json-secret"}'));
    expect(value).not.toContain('json-secret');
  });
  it('bounds circular or excessively nested extra data', () => {
    const value: Record<string, unknown> = {}; value.self = value;
    expect(JSON.stringify(redactTelemetry(value))).toContain('[truncated]');
  });
  it('redacts the outbound report before sending it', () => {
    const fetchMock = vi.fn().mockResolvedValue({});
    vi.stubGlobal('fetch', fetchMock);
    vi.stubGlobal('window', { location: { href: 'https://app.test/accept-invite?code=code-secret#refresh_token=fragment-secret' } });
    vi.stubGlobal('navigator', { userAgent: 'test' });
    reportError(new Error('failed https://app.test/callback?access_token=message-secret'), {
      refresh_token: 'extra-secret', details: { authorization: 'Bearer nested-secret' },
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body.url).toBe('https://app.test/accept-invite');
    for (const secret of ['code-secret','fragment-secret','message-secret','extra-secret','nested-secret']) {
      expect(JSON.stringify(body)).not.toContain(secret);
    }
  });
  it('never throws when reporting itself fails', () => {
    vi.stubGlobal('window', { location: { href: 'https://app.test/' } });
    vi.stubGlobal('navigator', { userAgent: 'test' });
    vi.stubGlobal('fetch', () => { throw new Error('network'); });
    expect(() => reportError(new Error('original'))).not.toThrow();
  });
});
