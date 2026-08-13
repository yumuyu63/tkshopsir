# Input contract 1.0

Unknown values are `null`, never `0`. Add `missing_reason` beside a missing field that materially affects a decision. Dates use ISO `YYYY-MM-DD`; timestamps use ISO 8601 with a timezone. Rates are decimals, so 10% is `0.10`.

```json
{
  "schema_version": "1.0",
  "analysis": {
    "analysis_date": "2026-08-12",
    "language": "zh-CN",
    "base_currency": "CNY",
    "requested_outputs": ["brief", "economics", "ranking", "calendar", "video_plan", "report"]
  },
  "seller_brief": {
    "markets": ["TH", "VN"],
    "budget_cny": 2000,
    "minimum_net_margin": 0.10,
    "minimum_contribution_cny": null,
    "target_price_ranges": [],
    "fulfillment_modes": ["CROSS_BORDER_DIRECT", "HYBRID"],
    "known_logistics_cost_cny": 10,
    "max_delivery_days": 12,
    "max_weight_kg": 2,
    "sample_budget_cny": 400,
    "content_budget_cny": 200,
    "creator_budget_cny": 300,
    "ad_budget_cny": 500,
    "inventory_budget_cny": 600,
    "inventory_limit_per_sku": null,
    "preferred_categories": ["textiles", "apparel", "daily essentials"],
    "excluded_categories": ["liquids", "license-required categories"],
    "videos_per_week": 24,
    "creator_resources": "NONE",
    "supplier_status": "NOT_CONFIRMED"
  },
  "candidates": [],
  "market_observations": [],
  "supplier_quotes": [],
  "fee_profiles": [],
  "events_and_climate": [],
  "evidence": []
}
```

## Candidate fields

Each candidate needs a stable `product_id`, product name, SKU definition, category path, target markets, procurement-cost range in CNY, gross and packaged weight when known, package dimensions, MOQ, production lead time, supplier status, risk flags, and source IDs.

## Market observation fields

Record market, platform, listing or dataset title, local price, currency, any displayed counters, `observation_scope`, observation date, source ID, and confidence. Allowed scopes include `SINGLE_LISTING`, `SEARCH_SNAPSHOT`, `CATEGORY_DATASET`, and `THIRD_PARTY_ESTIMATE`.

## Supplier quote fields

Record supplier ID, matched product/SKU, unit basis (`piece`, `pair`, `set`), unit cost, MOQ, sample cost, measured or declared weight/dimensions, production lead time, documents, quote date, source ID, and whether the quote includes tax or freight.

## Fee profile fields

Record market, shop type, category path, commission, transaction, growth/service, fixed-order, affiliate, effective dates, source ID, and `requires_confirmation`. The final Seller Center values take priority.

## Evidence fields

Each item requires `source_id`, publisher/platform, URL or authorized file identifier, source type, observed date, effective date when applicable, exact supported claim, scope, confidence, `charge_status`, and `redistribution_status`.
