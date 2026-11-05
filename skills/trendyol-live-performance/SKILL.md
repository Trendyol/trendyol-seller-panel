---
name: trendyol-live-performance
description: Monitors the current-day and real-time performance of a Trendyol store, covering live revenue, orders and visit metrics, today's best-selling products and the store profile. Use for requests about how much was sold today, what is selling best right now, live tracking, or the store rating and details. Today-only data; past periods belong to the sales analysis skill.
---

# Live performance

## Scope

- `getLiveMonitorMetrics` and `getLiveMonitorTopProducts` return **today / real-time** data only. For a past period, switch to the **trendyol-sales-analysis** skill.
- `getStore` returns the store profile and, when the tool returns them, store-level indicators.

## Flow

1. For "how is today going", call `getLiveMonitorMetrics` first. Add `getLiveMonitorTopProducts` when the seller also asks which products.
2. Take argument names from the live schema. Always pass a returned `storefrontCode` from `getStorefronts` (`defaultStorefrontCode` unless the seller picked another); never ask for a code or ID ([storefronts.md](../trendyol-seller-plugin/references/storefronts.md)).
3. The data is real-time. State the query time (Türkiye time) in the answer and briefly note that the figures change during the day.
4. If a comparison with yesterday or the same day last week is requested, fetch the past period separately with the sales analysis tools. State that the sources differ.

## Presentation

- One-line summary in the seller's language and number format, e.g. "As of 14:30 today: 182 orders, 31,420 TL revenue (TR)."
- For best sellers, a table of at most 10 rows: product, units, revenue.
- Show only the store fields that are returned. Do not show the Seller ID.
