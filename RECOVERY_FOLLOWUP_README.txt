Vestateck recovery-state verification follow-up

This is an INCREMENTAL bundle over the previously delivered v2 hardening files.
Contains 16 changed/new repository files. It is not the full repository
or the full prior hardening bundle. No application migrations or generated-type
changes are included; the resolved type-formatting issue is not re-edited.

Choose ONE method:
- From the repository root: git apply --check /path/to/vestateck-recovery-state-followup.patch
  then git apply /path/to/vestateck-recovery-state-followup.patch
- OR extract the ZIP's repository-relative files into a backed-up checkout.
Do not use both. If your files changed independently, stop on conflicts and review.

The patch was applied to reconstructed v2 baseline files and its results verified
byte-for-byte. Packaging README/checksum files need not be committed.

New functionality: format-2 content/sequence manifests, separate READ-ONLY security
baseline audit, 10 local database integration scenarios, and 19 pre-connection
safety tests. CI wiring added, but remote CI has not been executed here.

Read docs/insurance-brokerage/RECOVERY_STATE_VERIFICATION.md. Old format-1 content
manifests must be regenerated. Keep source quiescent during capture/dump. Never
commit real backup data, security baselines or private logs. Matching data does not
prove restored permissions: the synthetic archive passed content/sequence checks
but failed security comparison, as expected for omitted ACLs/owners.

No permissions were auto-restored, no live changes, no MFA changes, no commits,
pushes or deployments. Real off-site recovery and independent acceptance remain OPEN.
