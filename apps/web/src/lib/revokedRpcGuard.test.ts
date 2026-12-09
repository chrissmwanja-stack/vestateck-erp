import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// The 2026-12-05 definer audit revoked client EXECUTE on internal helpers. A migration
// that says "none is called from the web app" is only true until someone adds a call, and
// the failure then shows up as "permission denied" at runtime (this broke the manual
// journal detail panel). This guard fails the unit-test job the moment browser code calls
// a helper that a revoke migration removed from authenticated.
const root = fileURLToPath(new URL('../../../../', import.meta.url));
const migrations = join(root, 'supabase/migrations');
const src = join(root, 'apps/web/src');

function revokedHelpers(): string[] {
  const names = new Set<string>();
  for (const f of readdirSync(migrations)) {
    if (!/^\d+_revoke_client_execute_on_.*internal_helpers\.sql$/.test(f)) continue;
    const sql = readFileSync(join(migrations, f), 'utf8');
    const block = /p\.proname\s+in\s*\(([\s\S]*?)\)/i.exec(sql)?.[1] ?? '';
    for (const m of block.matchAll(/'([a-z0-9_]+)'/g)) names.add(m[1]);
  }
  return [...names];
}

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) return sources(p);
    return /\.(ts|tsx)$/.test(n) && !/\.test\.tsx?$/.test(n) && !n.endsWith('database.types.ts') ? [p] : [];
  });
}

describe('web app does not call RPCs revoked from client roles', () => {
  const revoked = revokedHelpers();

  it('finds the revoke migrations (guard is not silently empty)', () => {
    expect(revoked).toContain('platform_manual_journal_chain_state');
    expect(revoked).toContain('ins_price_charges_for');
  });

  it('has no .rpc() call to a revoked helper', () => {
    const offenders: string[] = [];
    for (const file of sources(src)) {
      const text = readFileSync(file, 'utf8');
      for (const name of revoked) {
        if (new RegExp(`\\.rpc\\(\\s*['"\`]${name}['"\`]`).test(text)) offenders.push(`${file.replace(root, '')} -> ${name}`);
      }
    }
    expect(offenders).toEqual([]);
  });
});
