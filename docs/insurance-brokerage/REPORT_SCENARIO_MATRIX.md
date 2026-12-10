# Insurance reporting scenario matrix

**Baseline:** `main` at `e836b4ffdab79b39d1a7c8e8eb85e29ced63fdbe` (10 December 2026)  
**Source of truth for implementation state:** `INSURANCE_IMPLEMENTATION_STATUS.md`  
**Purpose:** convert the report coverage gaps already recorded in the implementation status into explicit regression scenarios. This matrix does not approve report definitions or accounting treatments.

## Prioritisation

- **P0 — financial/as-at correctness:** voids and reversals, cancellation/endorsement timing, report-to-ledger tie-outs.
- **P1 — product completeness:** imported books, commission recognition variants, claims cash models, renewals and statutory charges.
- **P2 — advanced distribution:** co-insurance attribution, three-plus insurers, multi-currency and operational metrics.

A scenario is complete only when the fixture uses supported business/RPC paths where possible, the report result is asserted, its relevant ledger/subledger tie-out is asserted, and the SQL test passes on the fresh migration-replayed CI stack. A test file existing is not a pass.

## Scenario register

| Report | Priority | Missing scenario | Required assertion / risk | Existing test |
|---|---|---|---|---|
| Production / premium collected / outstanding premium (batch 1; DR-35–38) | P0 | Endorsement posting and E4 endorsement cancellation | Net written premium includes the posted delta and removes it on E4; no double count; report ties to the AR/ledger basis. | `test_ins_reports_batch1.sql` |
| Batch 1 | P0 | Policy reverse-and-reissue | Original policy's remaining net premium is removed on reversal date; replacement policy is counted on its own bind date. | `test_ins_reports_batch1.sql` — reversal-only production tie-out added in PR #86; CI pending |
| Batch 1 | P0 | Settlement/credit note voided after the as-at date | A void after the report date must not erase the receipt/credit that was valid on that date; after the void date it must be excluded. | `test_ins_reports_batch1.sql` |
| Batch 1 | P1 | Imported in-force policies | Imported opening book is excluded from written production unless the report contract explicitly includes it; no false production recognition on import. | `test_ins_reports_batch1.sql` |
| Commission earned / receivable (batch 2; DR-39–40) | P0 | Collection-triggered and insurer-settlement-triggered recognition, including reversal | Recognised commission follows each insurer agreement's configured trigger; a voided qualifying settlement reverses the same earned amount; no premature recognition. | `test_ins_reports_batch2.sql` |
| Batch 2 | P1 | Endorsements and imported policies | Commission report includes eligible endorsement movements and handles imported balances without double counting. | `test_ins_reports_batch2.sql` |
| Batch 2 | P0 | Commission receivable with non-zero rows on gross settlement basis | Receivable report returns open items with correct as-at allocation/void logic and ties to the commission receivable control balance. | `test_ins_reports_batch2.sql`, `test_ins_settlement_basis.sql` |
| Claims register / ageing (batch 3; DR-41–42) | P0 | Back-dated claim notification | A claim notified after the as-at date is absent before notification and appears on/after the notification date. | `test_ins_reports_batch3.sql` |
| Batch 3 | P0 | Claim payment voided after the as-at date | Paid/outstanding figures preserve the valid historical payment before its void date and reverse it thereafter. | `test_ins_reports_batch3.sql` |
| Batch 3 | P1 | Brokerage-managed claim cash | Insurer receipt and client payout flow through client money; paid/outstanding figures reconcile to the claim cash position. | `test_ins_reports_batch3.sql` |
| Batch 3 | P1 | Ageing beyond first bucket | Back-dated events exercise 31–60, 61–90 and 90+ buckets, with bucket totals reconciling to the register. | `test_ins_reports_batch3.sql` |
| Batch 3 | P2 | Co-insured claim attribution | Claim amount is attributed by insurer share with deterministic cent rounding; document whether lead-insurer-only output is intentional or incomplete. | `test_ins_reports_batch3.sql` |
| Cancellations / renewals (batch 4; DR-43–45) | P1 | Unresolved, declined and lapsed renewal outcomes | Expired policies without an outcome are unresolved; declined/lapsed outcomes are represented consistently in renewal and retention totals. | `test_ins_reports_batch4.sql` |
| Batch 4 | P1 | Imported policies and include-imported behavior | Imported policies are handled according to the explicit report option; imported records do not silently contaminate new-business measures. | `test_ins_reports_batch4.sql` |
| Batch 4 | P1 | Co-insured cancellation split | Return premium, insurer credit and retained/returned amounts are allocated per insurer share with rounding tie-out. | `test_ins_reports_batch4.sql` |
| Batch 4 | P0 | Cancellation posted in a different period from effective date | Report period uses the defined posting/effective date consistently; cancellation register and production report agree. | `test_ins_reports_batch4.sql` |
| Statutory charges (DR-47–50) | P0 | Settlement voided after as-at date | Historical collected/remitted charge amounts remain visible before void date and reverse after it. | `test_ins_statutory_charge_trace.sql` |
| Statutory charges | P1 | Cancelled policy, imported policy, manual pass-through and multiple charges on one policy | Every supported source is traceable; no duplicate or missing allocations; unsupported cases fail clearly. | `test_ins_statutory_charge_trace.sql` |
| Statutory charges | P0 — product gap, not merely test gap | Cancellation reversal/retention (DR-49) | Define and implement how billed/collected statutory charges are reversed or retained on cancellation before claiming report completeness. | No complete scenario until behavior is implemented |
| Statutory charges | P0 — product gap, not merely test gap | Brokerage-held authority remittance and statutory payable posting (DR-47) | Implement the approved collector/payable/remittance flow before testing it; existing accounts are documented as unused by posting. | No complete scenario until behavior is implemented |
| Insurer performance (DR-51) | P1 | Cancellations and imported policies | Premium and commission share reflects the policy population and cancellation treatment defined for the report. | `test_ins_reports_insurer_performance.sql` |
| Insurer performance | P1 | Multiple currencies | Results remain currency-separated and loss ratios use compatible currency bases; never sum unlike currencies. | `test_ins_reports_insurer_performance.sql` |
| Insurer performance | P1 | Claim notified after period end | Claim attribution follows the approved cohort/date rule and is consistent with claims register reporting. | `test_ins_reports_insurer_performance.sql` |
| Insurer performance | P2 | Three or more insurers | Per-insurer shares and cent allocation sum exactly to the policy/claim totals. | `test_ins_reports_insurer_performance.sql` |
| Insurer performance | P2 — product gap | Remittance timeliness and cancellation credits by insurer | Add measures only after definitions, source events and date basis are agreed; not included in the current report. | Not implemented |
| Dashboard (DR-52) | P0 | Endorsement and policy reversal | Dashboard premium/commission/cash/receivable measures match the underlying reports after endorsement and reversal. | `test_ins_dashboard_summary.sql` |
| Dashboard | P1 | Second currency and imported policies | Per-currency totals remain separate; imported portfolio is classified consistently with production and opening balances. | `test_ins_dashboard_summary.sql` |
| Dashboard | P1 | Overdue premium past due date | Overdue portion is driven by open-item due dates as at the selected period, not client-side policy dates. | `test_ins_dashboard_summary.sql` |

## Implementation notes

The first batch-1 regression addition is in PR [#86](https://github.com/chrissmwanja-stack/vestateck-erp/pull/86): a newly bound policy is reversed and the production report is asserted to show gross new business, the reversal movement and the resulting net written amount. It remains pending the PR's fresh-stack SQL test result.

1. Do not try to close a **product gap** by adding a test that encodes an unapproved accounting assumption. First update the relevant DR decision and obtain the required owner/accountant/compliance decision.
2. Keep each report's SQL assertions tied to the relevant GL control or subledger. UI snapshots alone are not sufficient.
3. Preserve tenant-isolation, access, input-validation and currency separation assertions when extending fixtures.
4. Use Africa/Kampala business-date helpers in fixtures and report logic. Avoid UTC date casts and ambient `current_date` assumptions.
5. Record each executed CI run in `INSURANCE_ACCEPTANCE_PLAN.md`; keep independent UAT and professional acceptance gates separate from automated test completion.

## Recommended execution order

1. Batch 1: E4/reversal and as-at void behavior.
2. Batch 2: non-zero commission receivable plus collection/settlement recognition reversals.
3. Batch 3: back-dated notification, voided payment and brokerage-managed claim cash.
4. Batch 4: posting/effective-period behavior, then renewal outcomes and co-insurance.
5. Statutory charges: resolve DR-47/DR-49 product gaps before test expansion.
6. Insurer performance and dashboard: multi-currency, imported and advanced co-insurance scenarios.

