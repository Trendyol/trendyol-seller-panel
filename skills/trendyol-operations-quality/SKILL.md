---
name: trendyol-operations-quality
description: Reviews Trendyol operations performance and product quality performance. Covers unsupplied and damaged rates, shipping and return times, zone targets, products closed for their quality score and the closure reasons. Use for requests about the operations score, where the seller stands against targets, shipping time, products closed for quality or why a product was closed.
---

# Operations and product quality

Tool names in this skill are discovery hints, not a fixed inventory. Call a tool only when the live tool list contains it and take its arguments from its live schema; if a hinted tool is not listed, say that the capability is unavailable through this connection.

## Operations (`getOperations`)

- Indicators: unsupplied and damaged rates, shipping and return times. `data.summary` gives the current values, `data.target` the zone targets.
- A target missing from `data.target` is **not applicable** in this zone; describe it as "not applicable". Do not treat it as missing data. Compare only keys present on both sides.
- Zone: always pass a returned `storefrontCode` from `getStorefronts` (`defaultStorefrontCode` unless the seller picked another), leave `destinationZoneId` empty and use the tool's default destination behavior. Do not ask the seller for a zone or storefront ID.
- If no date is given, the default is the current month. `period` (year, month, week) comes from the live schema. State `appliedFilters.destinationDefault` and the period in the answer.

## Product quality performance (`getProductQualityPerformance*`)

| Question | Tool hint |
| --- | --- |
| Products closed for their quality score | `getProductQualityPerformance` |
| Closure reasons and reason IDs | `getProductQualityPerformanceReasons` |
| Brand filter | `getProductQualityPerformanceBrands` |

- If the seller gives a reason or brand name, first find the ID with the matching helper tool, then call `getProductQualityPerformance`. Do not call a helper tool when there is no filter.
- If no date is given, the default is the last 7 days.

## Common rules

- Marketplace context is supplied by the federation. Never ask for a storefront code or ID, and add no storefront field other than the returned `storefrontCode` ([storefronts.md](../trendyol-seller-plugin/references/storefronts.md)).
- Use `reportFamily.uiLabel` as the report name. Do not show tool names to the seller.

## Presentation

- Operations: a table with indicator, current value, target and status (on target / off target / not applicable). Put off-target indicators first.
- Quality: product, barcode, closure reason (`reasonLabel`), date. If the result is paginated, state completeness.
- If asked, suggest operational steps the seller can check for off-target indicators. Do not present them as definite causes.
