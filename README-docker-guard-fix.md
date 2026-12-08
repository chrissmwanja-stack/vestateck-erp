# CI Docker address guard correction

Apply after the manual-journal follow-up. Use ZIP or patch, not both.

The journal runner's loopback-only inet_server_addr() check rejected the local Supabase container's bridge IP, although PGHOST was 127.0.0.1. This happened before fixture writes, not during approval tests. The recovery verifier had the same assumption and is corrected too.

Changes (5 repository files):
- Shared local-postgres-address helper accepts sockets/loopback by default.
- An explicit PGLOCAL_CONTAINER_ADDRESS can pin exactly one private IPv4; requires explicit loopback PGHOST. No blanket private-subnet permission. Pin values never enter SQL.
- Journal runner and recovery verifier use that helper. Existing local-host, disposable-database and forbidden-override guards remain.
- CI inspects the one running local supabase_db_ container, requires its 5432/tcp mapping to host port 54322, validates its single network IPv4 and exports that exact pin within the concurrency job. No manual production address should be supplied.
- Unit CI includes the helper tests.

Validated locally:
- 53 tests pass: 25 address-helper cases plus 28 existing preconnection guard tests.
- All 13 real journal PostgreSQL scenarios pass again over the local Unix socket.
- Recovery security-manifest succeeds read-only on a local *_restore_test database.
- Workflow YAML parsing, bash syntax and six mocked-Docker step cases pass (exact pin, public address, multiple addresses, missing address, wrong port, multiple containers).
- Patch application/reconstruction and ZIP integrity checked.

Docker is unavailable in this sandbox, so the actual Supabase Docker/hosted CI run still needs to be rerun. No migration, generated types, MFA, live database change, push or deployment.

Suggested commit:
fix(ci): pin local Supabase container address in database guards
