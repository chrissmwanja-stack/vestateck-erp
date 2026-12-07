// Shared request-shape validation. Field validation stays with each endpoint;
// malformed JSON, arrays and null are client errors, not internal exceptions.
export class RequestError extends Error {
  constructor(message: string, public readonly status = 400) { super(message); }
}

export async function readJsonBody<T extends object>(req: Request): Promise<T> {
  let value: unknown;
  try { value = await req.json(); }
  catch { throw new RequestError('Request body must be valid JSON'); }
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new RequestError('Request body must be a JSON object');
  }
  return value as T;
}

// Storage names are a single component, not caller-controlled directories.
export function safeFileComponent(value: unknown): string {
  return String(value ?? '').normalize('NFKC')
    .replace(/[^a-zA-Z0-9._-]+/g, '_').replace(/^\.+/, '').slice(0, 120) || 'document';
}

export function escapeLikeLiteral(value: string): string {
  return value.replace(/[\\%_]/g, '\\$&');
}
