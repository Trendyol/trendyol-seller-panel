---
name: trendyol-commission-tariffs
description: Reads Trendyol commission and tariff data, covering commission tariffs (PRC), the commission earnings summary, commission by brand and category, and Trendyol Plus tariffs. Use for requests about commission rates, the commission in a category, the commission earnings summary or the Plus tariff.
---

# Commission and tariffs

Call `getStorefronts` once and always pass a returned `storefrontCode` (`defaultStorefrontCode` unless the seller picked another) wherever the live schema accepts it; never ask for a code or ID and add no other storefront field ([storefronts.md](../trendyol-seller-plugin/references/storefronts.md)).

## Tool selection

| Question | Tool |
| --- | --- |
| Commission tariff list | `getPrc` |
| Commission summary | `getPrcSummary` |
| Commission earnings summary | `getPrcSummaryEarning` |
| Brand / category filter | `getPrcBrands`, `getPrcCategories` |
| Trendyol Plus tariff | `getTyplusTariff` |
| Brand / category filter for the Plus tariff | `getTyplusTariffBrands`, `getTyplusTariffCategories` |

## Flow

1. Take argument names from the live schema. Do not ask for brand and category IDs; find them with the helper tools.
2. Report rates and amounts only in the form the tool returns. If you rounded, say so.
3. For questions such as "what do I earn at this price", use the returned commission rate. If shipping and other deductions do not come from the tools, state explicitly that the calculation covers commission only.
4. Tariffs can change over time. Show validity dates when they are returned.

## Presentation

- Table: category or brand, commission rate, validity and, if any, conditions.
- End with: storefront, filters, completeness.
