---
name: trendyol-commission-tariffs
description: Reads Trendyol commission and tariff data, covering product commission plans (commission tariffs), the commission earnings summary, commission by brand and category, and Trendyol Plus tariffs. Use for requests about commission rates, the commission in a category, the commission earnings summary or the Plus tariff. Current tariff group eligibility, barcode price tiers and 3/4-day tariff sections belong to trendyol-seller-rate-card-list.
---

# Commission and tariffs

Business Advisor provides read-only reports, including commission plans filtered by barcode. For an ambiguous barcode tariff request, ask whether the seller wants the commission plan report or the eligible group's price tiers before reading. If the live connection has no tariff group reads, use the report and say that group price tiers are not available through this connection. For the latter, use `trendyol-seller-rate-card-list`. An explicit request to schedule a group price belongs to `trendyol-seller-rate-card-scheduled-price-create`. Resolve the eligible group and barcode there, even after a report.

Call `getStorefronts` once and always pass a returned `storefrontCode` (`defaultStorefrontCode` unless the seller picked another) wherever the live schema accepts it; never ask for a code or ID and add no other storefront field ([storefronts.md](../trendyol-seller-plugin/references/storefronts.md)).

## Tool selection

Tool names in this skill are discovery hints, not a fixed inventory. Call a tool only when the live tool list contains it and take its arguments from its live schema; if a hinted tool is not listed, say that the capability is unavailable through this connection.

| Question | Tool hint |
| --- | --- |
| Commission plan report for a period or barcode | `getProductCommissionPlans` |
| Commission summary | `getProductCommissionPlansSummary` |
| Commission earnings summary | `getProductCommissionPlansSummaryEarning` |
| Brand / category filter | `getProductCommissionPlansBrands`, `getProductCommissionPlansCategories` |
| Trendyol Plus tariff | `getTrendyolPlusTariff` |
| Brand / category filter for the Plus tariff | `getTrendyolPlusTariffBrands`, `getTrendyolPlusTariffCategories` |

## Flow

1. Take argument names from the live schema. Do not ask for brand and category IDs; find them with the helper tools.
2. Report rates and amounts only in the form the tool returns. If you rounded, say so.
3. For questions such as "what do I earn at this price", use the returned commission rate. If shipping and other deductions do not come from the tools, state explicitly that the calculation covers commission only.
4. Tariffs can change over time. Show validity dates when they are returned.

## Presentation

- Table: category or brand, commission rate, validity and, if any, conditions.
- End with: storefront, filters, completeness.

For the commission on a specific campaign registration, use trendyol-seller-campaigns and its returned campaignCommission. A missing campaign rate must stay unknown.
