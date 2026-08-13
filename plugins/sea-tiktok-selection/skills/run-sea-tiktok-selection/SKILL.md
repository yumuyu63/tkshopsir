---
name: run-sea-tiktok-selection
description: Run a licensed, evidence-based TikTok Shop Thailand and Vietnam product-selection workflow. Use when a seller asks for a task brief, single-product assessment, candidate ranking, unit economics, supplier/market evidence review, launch calendar, abstract-funny versus proof-led video plan, or an Excel-ready selection report for TikTok Shop Thailand or Vietnam.
---

# SEA TikTok Shop Selection

Use the remote `sea-tiktok-selection-core` MCP tools for premium calculations and report assembly. Treat this Skill as a thin orchestrator: do not reproduce hidden scoring weights, private fee packs, license checks, or server-side datasets locally.

## 1. Identify the requested run

Classify the request as one or more of:

- `TASK_BRIEF`: normalize seller profit, fulfillment, budget, category, and content constraints.
- `ONE_PRODUCT`: evaluate a named product in Thailand and/or Vietnam.
- `BATCH_SELECTION`: compare and rank multiple products.
- `LAUNCH_PLAN`: create milestones, content allocation, and a 30-day test plan.
- `REPORT`: create an Excel-ready result and evidence ledger.

Read [input-schema.md](references/input-schema.md) before collecting or normalizing fields. Unknown values must remain `null` with a `missing_reason`; never silently replace an unknown price, fee, weight, lead time, or cost with zero.

## 2. State the cost boundary before research

Tell the user which resources are free or paid for this run. Use the exact classifications in [cost-catalog.md](references/cost-catalog.md). At minimum distinguish:

- the commercial Plugin license;
- the buyer's Codex/ChatGPT plan;
- public web pages;
- optional paid data providers;
- samples, inventory, logistics, creator commissions, advertising, laboratory tests, and compliance work.

Never imply that a paid data subscription, samples, advertising, or logistics are included in the Plugin license.

## 3. Verify authorization

Call `license_status` first. The MCP configuration supplies the license token and installation ID from environment variables.

If authorization is missing, expired, suspended, revoked, over quota, or the device limit is exceeded:

1. Stop before premium economics, scoring, calendar, evidence packaging, or report generation.
2. Return the user's normalized raw inputs so they are not lost.
3. Explain the exact activation or renewal action.
4. Do not recreate premium output locally. This is a fail-closed rule.

The basic act of asking clarifying questions and preserving input is allowed without a premium result.

## 4. Build the task brief

Call `create_task_brief` with the normalized seller constraints. Preserve user-provided numbers exactly and expose every planning default separately under `assumptions`.

Required decision fields include:

- target market(s) and analysis date;
- total 30-day budget and budget sub-pools;
- minimum net margin and minimum contribution profit when known;
- fulfillment mode, delivery limit, maximum weight, and known logistics cost;
- preferred and excluded categories;
- weekly content capacity, creator resources, and supply-chain status;
- candidate products and target listing windows when supplied.

If the total of requested budget sub-pools exceeds the total budget, show the conflict and ask the user to choose or accept a proportional planning allocation. Do not hide the overage.

## 5. Assemble evidence lawfully

Follow [source-policy.md](references/source-policy.md).

Use only:

- public pages that are accessible without bypassing controls;
- files or Seller Center exports the user is authorized to use;
- official APIs and data sources covered by the user's own license;
- direct supplier quotes supplied by the user or collected through ordinary public inquiry.

Do not bypass CAPTCHAs, access controls, robots restrictions, rate limits, account permissions, or anti-bot measures. Do not request or store cookies, passwords, private API keys, or seller login secrets.

For each material fact record `source_id`, publisher/platform, URL or file, observation date, applicable/effective date, scope, cost status, redistribution status, confidence, and the exact claim supported. A listing's displayed sales or reviews describe that listing only unless a documented dataset explicitly says otherwise.

Pass evidence records to `get_evidence_bundle`. Never convert ratings, reviews, search position, or a public listing counter into market-wide sales.

Before applying platform planning fees or dated market triggers, call `get_market_reference_pack` for the requested markets and analysis date. If its review date has passed, treat the pack as stale and refresh from the cited official pages; do not silently use it as current truth.

## 6. Calculate economics

Call `calculate_unit_economics` for each product-market-scenario combination. Read [output-schema.md](references/output-schema.md) for required fields.

Use three scenarios when enough data exists:

- `CONSERVATIVE`: high cost, high return/marketing reserve, low realized price.
- `BASE`: best supported planning assumptions.
- `UPSIDE`: lower supported cost or higher supported realized price, clearly labeled.

The server result must separate:

- listed price, seller-funded discount, and realized revenue;
- product, packaging, domestic and cross-border logistics costs;
- commission, transaction, growth/service, and fixed-order fees;
- affiliate, advertising, returns, foreign-exchange, tax/compliance, and other reserves;
- contribution profit, contribution margin, break-even price, and target-margin price.

Platform fees and exchange rates are time-sensitive estimates. Tell the user to confirm current values in Seller Center before listing. Do not promise profit or order volume.

## 7. Screen, score, and decide

Call `score_candidates` only after economics and evidence are present.

Hard-gate before ranking:

- excluded, prohibited, liquid, license-required, or unsupported regulated category;
- unresolved intellectual-property risk;
- battery/electrical/transport documents missing where applicable;
- delivery, actual/volumetric weight, MOQ, or budget outside seller limits;
- negative contribution profit or minimum-margin failure in the required scenario;
- price needed for the margin is outside the supported market range;
- critical evidence or supplier fields missing.

Use only these eligibility states: `ELIGIBLE`, `NEEDS_DATA`, `REJECTED`.
Use only these recommendations: `LAUNCH_NOW`, `SMALL_TEST`, `CONDITIONAL`, `HOLD`.

Demand can be strong while economics fail. Keep demand, evidence confidence, and profit as separate conclusions.

## 8. Build the launch and content plan

Call `build_launch_calendar` with event windows, sourcing/sample lead time, listing lead time, cross-border delivery time, local-stock buffer, and content lead time. A date-specific product is not viable for cross-border direct fulfillment if the latest safe order date has passed.

Call `create_video_plan` for eligible or conditional products. For the user's abstract/funny style, use this conversion structure:

1. 0–3 seconds: culturally understandable absurd or self-deprecating hook.
2. 3–8 seconds: recognizable local pain point.
3. 8–15 seconds: product appears as the mechanism, not a random prop.
4. 15–22 seconds: real proof, comparison, fit, texture, or use test.
5. 22–28 seconds: one clear offer and CTA.

Split weekly output between abstract-hook/proof videos and conventional proof-first videos so the seller can compare retention and conversion. Comedy is a hook hypothesis, not evidence of orders. Avoid humiliation of protected groups, dangerous stunts, false demonstrations, medical claims, and absolute guarantees.

## 9. Create the report bundle

Call `create_report_bundle` with the brief, economics, scores, calendar, content plan, and evidence bundle. Every premium bundle must include:

- `run_id`, `generated_at`, `data_as_of`, Plugin/core/rules versions;
- license serial watermark and server signature;
- assumptions, missing data, confidence, hard-gate outcomes, and rejection reasons;
- a complete cost-status table;
- a source ledger with one or more source IDs for each material external claim;
- a final decision per product and a next-action checklist.

When spreadsheet capability is available, populate the supplied [selection-workbook-template.xlsx](assets/selection-workbook-template.xlsx). Otherwise return the structured JSON/CSV/Markdown bundle and clearly state that no workbook was generated.

Do not put secrets, raw license tokens, cookies, personal prompts, or private supplier contact details in reports. The visible watermark may be removed by a bad actor, so never describe it as perfect DRM.

## 10. Quality checks before delivery

Check all of the following:

- no unknown monetary value was treated as zero;
- budget allocation does not exceed the declared total without a visible warning;
- currency conversion direction and date are explicit;
- fixed local fees are converted exactly once;
- actual weight and volumetric weight are not confused;
- every number from outside the user input has a source and observation/effective date;
- listing-level counters are not presented as market totals;
- score and recommendation do not contradict a hard gate;
- every capability and data source is marked `FREE`, `PAID`, `OPTIONAL_PAID`, or `BUSINESS_COST`;
- output has no formula errors, credential material, or executable spreadsheet injection.

Conclude with a compact `do now / verify first / do not do` handoff. Keep uncertainties visible.
