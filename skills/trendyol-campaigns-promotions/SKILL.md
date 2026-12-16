---
name: trendyol-campaigns-promotions
description: Reports on Trendyol campaigns, deal products, flash sales and promotions and analyzes their performance with brand and category filters. Use for requests about active campaigns, a campaign summary, flash products, promotion performance or which campaign drove the most sales.
---

# Campaigns and promotions

## Core rules

- Take argument names from the live schemas. If no date is given, the campaign tools default to the last 30 days. State the applied range (`appliedFilters`) in the answer.
- Do not ask for IDs for brand and category filters. Use the matching helper tool (`getCampaignBrands`, `getCampaignCategories`, `getDealBrands`, `getDealCategories`, `getFlashBrands`, `getFlashCategories`).
- Marketplace context is supplied by the federation. Call `getStorefronts` once and always pass a returned `storefrontCode` (`defaultStorefrontCode` unless the seller picked another) wherever the live schema accepts it; never ask for a code or ID and add no other storefront field ([storefronts.md](../trendyol-seller-plugin/references/storefronts.md)).

## Tool selection

Tool names in this skill are discovery hints, not a fixed inventory. Call a tool only when the live tool list contains it and take its arguments from its live schema; if a hinted tool is not listed, say that the capability is unavailable through this connection.

| Topic | List hint | Summary hint | Extra hints |
| --- | --- | --- | --- |
| Campaigns | `getCampaigns` | `getCampaignSummary` | `getCampaignGraph` (time series), `getCampaignContentBased`, `getCampaignListingBased` |
| Deal products | `getDeals` | `getDealSummary` | — |
| Flash sales | `getFlashes` | `getFlashSummary` | — |
| Discounts | `getDiscounts` | `getPromotionToolMetrics` | `getDiscountTypes`, `getDiscountStatusTypes` (filter values) |

## Flow

1. For "how is it going", call the **summary** tool first. Add the list or details only when needed.
2. Get the valid discount status and type filter values from `getDiscountStatusTypes` and `getDiscountTypes`. Do not invent values.
3. For campaign impact per product, use `getCampaignContentBased` or `getCampaignListingBased`.
4. If a trend is asked for, fetch the series with `getCampaignGraph` and highlight the highest and lowest days.

## Presentation

- Main metrics: revenue, units sold, number of participating products and, if available, discount cost. Rely only on returned fields.
- When comparing campaigns, use the same period and filters. If they differ, say so.
- End with: date range, filters and report type (`reportFamily.uiLabel`).
- Use trendyol-seller-campaigns for participation and campaign product changes. A performance row alone cannot establish enrollment.
