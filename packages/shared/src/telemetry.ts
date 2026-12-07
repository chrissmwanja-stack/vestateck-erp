// Treat all telemetry as untrusted and potentially sensitive. Shared between the
// browser reporter and server collectors so older/forged clients are redacted too.
const SENSITIVE_KEY = /token|password|authorization|secret|api[_-]?key|cookie/i;
const REDACTED = '[REDACTED]';

export function telemetryUrl(value: unknown): string | undefined {
  if (typeof value !== 'string' || !value) return undefined;
  try {
    const relative = value.startsWith('/') && !value.startsWith('//');
    const url = new URL(value, relative ? 'https://telemetry.invalid' : undefined);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return '[redacted-url]';
    // Never include credentials, search parameters or fragments, even on asset URLs.
    return relative ? url.pathname : url.origin + url.pathname;
  } catch { return '[redacted-url]'; }
}

function redactText(value: string): string {
  return value
    .replace(/https?:\/\/[^\s<>"')]+/gi, (url) => telemetryUrl(url) ?? '[redacted-url]')
    .replace(/\bBearer\s+[a-zA-Z0-9._~+\/-]+=*/gi, 'Bearer [REDACTED]')
    .replace(/\beyJ[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+\b/g, REDACTED)
    .replace(/\b((?:access_token|refresh_token|id_token|token_hash|password|authorization|secret|api[_-]?key)["']?\s*[=:]\s*["']?)[^\s&,;"'}]+/gi, '$1[REDACTED]');
}

export function redactTelemetry(value: unknown, depth = 0): unknown {
  if (depth > 5) return '[truncated]';
  if (typeof value === 'string') return redactText(value);
  if (value === null || value === undefined || typeof value === 'number' || typeof value === 'boolean') return value;
  if (Array.isArray(value)) return value.slice(0, 30).map((v) => redactTelemetry(v, depth + 1));
  if (typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).slice(0, 50).map(([key, v]) => [
      key, SENSITIVE_KEY.test(key) ? REDACTED : redactTelemetry(v, depth + 1),
    ]));
  }
  return '[unsupported]';
}
