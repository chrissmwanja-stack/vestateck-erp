#!/usr/bin/env bash
# Set a throwaway login password on every seeded @test.local account of the
# LOCAL Supabase stack (supabase start). supabase/seed.sql seeds random,
# unusable passwords on purpose, so nothing usable is ever committed.
#
# Usage:
#   E2E_DEFAULT_PASSWORD='something-random' bash scripts/set-local-test-password.sh
#
# Then export the same E2E_DEFAULT_PASSWORD for Playwright (see e2e/README.md).
#
# Refuses to run against anything but the local stack (127.0.0.1 / localhost).
set -euo pipefail

: "${E2E_DEFAULT_PASSWORD:?Set E2E_DEFAULT_PASSWORD to the throwaway password to apply}"

PGHOST="${PGHOST:-127.0.0.1}"
PGPORT="${PGPORT:-54322}"
export PGPASSWORD="${PGPASSWORD:-postgres}"

case "$PGHOST" in
  127.0.0.1|localhost) ;;
  *) echo "Refusing to run against non-local host '$PGHOST'." >&2; exit 1 ;;
esac

psql -h "$PGHOST" -p "$PGPORT" -U postgres -d postgres -v ON_ERROR_STOP=1 \
  -v pw="$E2E_DEFAULT_PASSWORD" <<'SQL'
update auth.users
   set encrypted_password = extensions.crypt(:'pw', extensions.gen_salt('bf')),
       updated_at = now()
 where email like '%@test.local';
select count(*) as accounts_updated from auth.users where email like '%@test.local';
SQL
