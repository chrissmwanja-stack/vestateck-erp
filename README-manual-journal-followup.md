# Manual-journal follow-up — incremental local changes

Eight repository files over the previously delivered v2 bundle PLUS recovery-state follow-up.
Use this ZIP OR the matching patch, not both. This is not the complete historical hardening bundle.

- Existing approval locking passed 13 real PostgreSQL scenarios; no decision-RPC change.
- New forward migration 20261205190000 fixes maker withdrawal's checker-field conflict and adds its own audit event, without weakening maker-checker controls.
- Full 170-file local SQL suite passed. Nine new preconnection guard tests passed (28 with existing recovery guards). CI job wired; remote CI not claimed.
- See docs/insurance-brokerage/MANUAL_JOURNAL_CONCURRENCY.md for reproduction and limits.

Review/back up local changes before copying. For patch use: git apply --check vestateck-manual-journal-followup.patch, then git apply vestateck-manual-journal-followup.patch. A failed check means reconcile the current checkout; do not force overwrite.

No generated types included or needed: RPC signatures and table shapes are unchanged.
No live database changes, deployment, push, commit, MFA change or human production/UAT sign-off.
Applying files is not authorization to deploy the migration. Follow the existing review/release gates.
