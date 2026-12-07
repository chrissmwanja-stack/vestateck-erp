Vestateck ERP — non-MFA hardening bundle

Base commit: 77af6683f2b78b5894f0d6a3025c47553671cb67
Branch: fix/non-mfa-security-hardening
Repository files included: 166 (modified and newly added)

ZIP: complete contents of changed/new files, using repository-relative paths.
Extract into a BACKUP or clean checkout of the repository at the base commit.
This is not the entire repository; dependencies and unchanged files are excluded.

PATCH alternative (do not apply both methods):
  git checkout -b fix/non-mfa-security-hardening 77af6683f2b78b5894f0d6a3025c47553671cb67
  git apply --check /path/to/vestateck-non-mfa-hardening.patch
  git apply /path/to/vestateck-non-mfa-hardening.patch

The patch was checked and applied against reconstructed base files, and all
resulting file contents were compared byte-for-byte to the working changes.
No commits, pushes or deployments were made to prepare this bundle.

Important: database migrations must be deployed before the revised accept-invite
Edge Function. Deployment requires separate authorization. MFA behavior is unchanged.
Many SQL test files have a one-line session-helper include needed for the newly
closed default permissions; include the support file too. The MFA-named SQL test
only receives that harness include, not a policy/enforcement change.

Verification and limitations: docs/NON_MFA_HARDENING_REVIEW.md
876 logic/Edge/API tests; 7 focused auth-component tests; 170 SQL files;
3 two-session invitation concurrency scenarios passed. Full build and full
Supabase/remote CI verification are not claimed.
