# Output contract 1.0

Premium tools return structured JSON. Every tool response contains:

- `schema_version`
- `run_id`
- `generated_at`
- `data_as_of`
- `core_version`
- `rules_version`
- `license_serial`
- `assumptions`
- `warnings`
- `confidence`

The final report additionally contains a server `signature` over the canonical bundle. A signature helps identify modification; it does not stop screenshots, copying, or independent re-analysis.

## Unit economics row

Required fields:

- product, market, scenario, local currency, listed price, realized revenue, exchange rate and date;
- product, packaging, domestic, cross-border, platform percentage, fixed-order, affiliate, ad, return, FX, tax/compliance, and other cost components in CNY;
- total variable cost, contribution profit, contribution margin, break-even local price, target-margin local price;
- `fees_are_estimates`, `seller_center_confirmation_required`, source IDs, missing fields, and scenario assumptions.

## Candidate decision

Required fields:

- `eligibility`: `ELIGIBLE`, `NEEDS_DATA`, or `REJECTED`;
- `recommendation`: `LAUNCH_NOW`, `SMALL_TEST`, `CONDITIONAL`, or `HOLD`;
- score from 0 to 100 when eligible enough to score;
- score-band label, hard-gate results, missing data, risk flags, evidence confidence, economics summary, and reasons.

Server-side weights and private rules are deliberately not returned.

## Run files

When a file bundle is created, use a unique directory per run:

```text
outputs/<run_id>/
  run_manifest.json
  normalized_brief.json
  evidence_ledger.csv
  candidate_economics.csv
  ranked_products.csv
  selection_report.md
  selection_workbook.xlsx
  launch_calendar.csv
  video_scripts.csv
  validation_plan_30_days.csv
  decision_log.json
```

`run_manifest.json` lists data cutoff, versions, input hash, generated files, validation status, and all free/paid dependencies used.
