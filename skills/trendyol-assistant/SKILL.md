---
name: trendyol-assistant
description: Router for general or ambiguous Trendyol seller-account requests. Classifies the request (sales, orders, products, price or stock, campaigns, coupons, reviews, customers, commissions, operations, reports) and picks the matching Trendyol task skill and tool family. Use for broad requests such as how is my store doing, where do I stand on Trendyol, or help me with my shop.
---

# Trendyol Seller Assistant — Router

This skill classifies the request and hands off to the matching task skill. Always apply the [core Seller skill](../trendyol-seller-plugin/SKILL.md) for general rules, completeness and privacy.

## First

1. If the Trendyol Seller tools are not loaded, switch to the **trendyol-getting-started** skill.
2. Call `getStorefronts` once per session and always pass a returned `storefrontCode` (`defaultStorefrontCode` unless the seller picked another) wherever the live schema accepts it; with one storefront use it without asking, and never ask for a code or ID ([storefronts.md](../trendyol-seller-plugin/references/storefronts.md)).
3. If the request has no date range, use the tool's default and state the applied range (`appliedFilters`) in the answer.

## Intent → skill

Tool names in this table are discovery hints, not a fixed inventory. Call a tool only when the live tool list contains it and take its arguments from its live schema; if a hinted tool is not listed, say that the capability is unavailable through this connection.

| The seller asks about | Skill | Tool hints |
| --- | --- | --- |
| Revenue, units sold, net orders, best sellers, brand/category/country breakdown | trendyol-sales-analysis | `getSalesBy*`, `getSalesNetOrderCount` |
| Shipment packages, preparation queues, delivery status, delays | trendyol-orders-shipments | `getShipmentPackages` |
| Product list, approval status, category attributes, brand lookup | trendyol-product-catalog | `getProducts`, `getCategory*`, `getBrands` |
| Price, stock or archive changes discovered on the live connection | trendyol-product-updates | exact live action-specific public tool |
| New product or variant creation, only if the live connection exposes such an action | trendyol-product-create | `getBrands`, `getCategory*`, exact live action-specific public tool |
| Campaigns, deals, flash sales, promotions | trendyol-campaigns-promotions | `getCampaign*`, `getDeal*`, `getFlash*`, `getPromotion*` |
| Coupons | trendyol-coupons | `get*Coupons` |
| Product or store reviews, ratings | trendyol-reviews | `getProductReview*`, `getSellerReview*` |
| Today's order count or other real-time performance | trendyol-live-performance | `getLiveMonitor*` |
| Customer profile: city, age, gender, hour, basket | trendyol-customer-distribution | `getDistribution*` |
| Views, favorites, add-to-cart, conversion | trendyol-engagement-conversion | `getInteractions*` |
| Commission, tariffs, Trendyol Plus | trendyol-commission-tariffs | `getProductCommissionPlans*`, `getTrendyolPlusTariff*` |
| Operations KPIs and targets, product quality performance (closed products) | trendyol-operations-quality | `getOperations`, `getZones`, `getProductQualityPerformance*` |
| Overall status, weekly or monthly summary | trendyol-weekly-report | several domains |
| Comparing countries or storefronts | trendyol-storefront-comparison | one call per storefront |

If a request fits several rows, start with the skill that answers the narrowest question. Add another domain only when the seller asks for it or the answer needs it.

## Requests outside the catalog

- If the live catalog has no matching data or action, say so plainly. Do not estimate account data from other sources. Suggest a close supported read if one exists.
- API contracts, integration code, webhooks and SDK questions are outside this plugin's scope. Refer the seller to the separate Trendyol integration developer plugin.
- For a change request, do not present the action as executable unless one consistent descriptor exists in live `mutation.actions[]` and its exact public tool is currently discovered.

## Answer format

- Reply in the seller's language.
- Put the direct answer on the first line, then a short table or bullet list, and end with the applied filters and a completeness note.
- Format currency and dates in the seller's locale (for Turkish, e.g. `1.234,50 TL`, `18 Eki 2026`).
- Do not present partial or paginated results as complete. State a total count only when the tool returned it.
