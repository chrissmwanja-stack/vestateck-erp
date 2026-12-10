# Industry template and module extension guide

**Reviewed against:** `main` at `e836b4ffdab79b39d1a7c8e8eb85e29ced63fdbe` (10 December 2026)  
**Purpose:** explain which VestaPortal extensions are data-only and which require application/database code. This avoids promising that a new executable module can be introduced by editing a template alone.

## 1. Two different extension operations

### Add or refine an industry template

A new template is primarily data:

1. Create an active `industry_templates` row through the platform-admin template screen / `save_industry_template()`.
2. Add departments and module items. Every module item must refer to an active, tenant-entitled `platform_modules.key`.
3. Add workflow stages only where the template is intended to seed the procurement `requests` approval pipeline. An insurance template with no request stages is valid.
4. Add chart-of-account, posting-rule and feature-flag items using the supported item kinds.
5. Preview/apply to a disposable tenant and verify the resulting entitlements, departments, accounts, posting rules and flags.

The current template editor directly edits `department`, `module` and `workflow_stage` items. It preserves the other item kinds as pass-through data when saving, so editing the visible fields does not silently delete chart, posting-rule or feature-flag items.

### Add a new executable module

A registry row alone does not create a working module. A new module requires a reviewed migration and application implementation:

1. Insert its key, display name, tier, vertical, route base, entitlement flag and sort order into `platform_modules`.
2. Add the tenant-facing UI, routes and module shell/portal configuration.
3. Add navigation nodes and route guards using the registry key.
4. Add authorization helpers/RLS/RPCs and tenant-isolation tests for its data.
5. Add module-specific tests and update generated database types if the schema changes.
6. Add the module to the relevant industry template only after its workflows and permissions are ready.

The `platform_modules` registry replaces fixed database CHECK lists and is the source for invite validation and frontend display labels. The navigation tree remains code-defined; CI validates its `requiredModule` and `requiredEntitlement` keys against the registry fixture, and development warns about unknown keys.

## 2. Current supported template item kinds

| Kind | Purpose | Editor behavior |
|---|---|---|
| `department` | Tenant department seed | Directly editable |
| `module` | Tenant entitlement | Directly editable; validated against active tenant-entitled registry keys |
| `workflow_stage` | Ordered procurement request approval stage | Directly editable |
| `gl_account` | Account code, name, type and control-account flag | Preserved as pass-through; applied fill-only |
| `posting_rule` | Posting role to account-code mapping | Preserved as pass-through; applied only if no existing mapping conflicts |
| `feature_flag` | Tenant flag default | Preserved as pass-through; existing differing tenant overrides are reported as conflicts |

The database and editor do not currently support arbitrary custom item kinds. The Phase 0 audit records `doc_sequence` and `lookup` as not added. New item kinds need schema validation, application semantics, UI handling or safe pass-through, and tests before they are used.

## 3. Seeding and applying to an existing tenant

These are not identical operations:

- `seed_tenant_defaults()` is the new-tenant path. Departments, request workflow and module entitlements are first-time seeded only when the tenant has no departments and no workflow stages. It records the initial `tenants.industry_template`.
- Chart accounts, posting rules and feature flags are fill-only and safe to repeat through `platform_apply_template_items()`.
- `apply_template()` supports preview/fill for module entitlements, departments, feature flags, GL accounts and posting rules. It does not apply workflow stages; the workflow template operation is separate.
- Applying a template to an existing tenant does not automatically relabel `tenants.industry_template`. Treat changing that label as a separate owner decision, not an implied side effect.

Applying a template is additive and conflict-reporting, not a destructive "make this tenant exactly match the template" operation. Existing accounts, posting mappings, flag overrides and departments are not silently overwritten or removed.

## 4. Dependency metadata

`platform_modules.depends_on` is currently stored and returned as metadata, but the repository explicitly states that the registry does not enforce it. Current seeded dependencies are empty. Do not populate this field assuming it will automatically grant prerequisite modules or block invalid entitlement combinations.

Before the first non-empty dependency is introduced, implement and test server-side validation for:
- unknown, inactive and non-entitleable dependencies;
- dependency cycles;
- adding a module whose prerequisites are not entitled;
- removing/deactivating a prerequisite that is still required;
- consistent behavior in tenant creation, template preview/apply and manual entitlement changes.

Until then, keep `depends_on` empty and treat it as descriptive metadata only.

## 5. Verification references

- Registry migration: `supabase/migrations_archive/2026-11/20261008061315_platform_modules_registry.sql`
- Template item kinds and apply path: `supabase/migrations_archive/2026-11/20261008083846_template_kinds_gl_flags_apply_template.sql`
- Registry regression: `supabase/tests/test_platform_modules_registry.sql`
- Insurance template acceptance: `supabase/tests/test_insurance_template_v0.sql`
- Navigation registry validation: `apps/web/src/features/navigation/validateNavModules.test.ts`
- Runtime registry hook: `apps/web/src/lib/useModuleRegistry.ts`
- Template editor: `apps/web/src/features/admin/IndustryTemplatesAdmin.tsx`
- Historical decisions and remaining seams: `PHASE0_COUPLING_AUDIT.md`

## 6. Current boundary

The current architecture supports new industry configurations from existing modules without a code deploy. It does not support a new workflow engine, a new module's UI/permissions, or arbitrary template item semantics without code and migration work. Keep those two levels of extensibility distinct in product claims and onboarding documentation.
