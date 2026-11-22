---
name: trendyol-engagement-conversion
description: Analyzes Trendyol product interactions and conversion rates, covering views, favorites, add-to-cart and purchase conversion metrics. Use for requests about how often products were viewed, the conversion rate, products that get many views but few sales, or shoppers who add to cart without buying.
---

# Engagement and conversion

Call `getStorefronts` once and always pass a returned `storefrontCode` (`defaultStorefrontCode` unless the seller picked another) wherever the live schema accepts it; never ask for a code or ID and add no other storefront field ([storefronts.md](../trendyol-seller-plugin/references/storefronts.md)).

## Tool selection

Tool names in this skill are discovery hints, not a fixed inventory. Call a tool only when the live tool list contains it and take its arguments from its live schema; if a hinted tool is not listed, say that the capability is unavailable through this connection.

| Question | Tool hint |
| --- | --- |
| Product interaction metrics | `getInteractions` |
| Conversion rate | `getInteractionsConversionRate` |
| Brand / category filter | `getInteractionsBrands`, `getInteractionsCategories` |

## Flow

1. Take argument names, the date range and sorting from the live schema. Do not ask for IDs for brand and category filters.
2. For "many views but few sales", evaluate high views together with low conversion. If you applied a threshold, state it explicitly.
3. If needed, add sales data for the same period with **trendyol-sales-analysis**. Make sure the periods match.
4. Compute rates only from returned fields. Do not invent a rate when the denominator is missing.

## Presentation

- Funnel: views → favorites / add-to-cart → purchase, with step-by-step rates.
- A table of at most 10 rows for problem products. If asked, suggest possible causes (price, images, review rating, stock) as items to check. Do not present them as definite causes.
- End with: period, storefront, filters, completeness.
