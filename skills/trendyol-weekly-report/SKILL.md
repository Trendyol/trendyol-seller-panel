---
name: trendyol-weekly-report
description: Prepares a periodic business report for a Trendyol store that combines several domains. Sales, best sellers, order status, campaigns, reviews, operations and conversion are summarized in one report. Use for requests for a weekly report, a monthly summary, the overall state of the store, an executive summary or what happened this week.
---

# Weekly / periodic business report

## Scope and period

- The default period is the last 7 days. If the seller asks for a monthly report, use the last 30 days or the calendar month and state which one you chose.
- The comparison period is the previous period of equal length. Skip the comparison if the seller does not want it.
- Call `getStorefronts` once and always pass a returned `storefrontCode` (`defaultStorefrontCode` unless the seller picked another); do not ask for a code or ID or add other storefront fields. If it returns several storefronts and the seller named none, report each returned storefront in its own section, with its own `storefrontCode` calls and returned currency; never sum figures across storefronts or currencies. For a side-by-side market comparison, use **trendyol-storefront-comparison**.

## Sections and tools

Make only the calls each section needs. The tool names in parentheses are discovery hints, not a fixed inventory: call a tool only when the live tool list contains it and take its arguments from its live schema. Mark a section whose tool is not listed or returns an error as "data not available" and complete the report.

1. **Summary** — revenue and units for the period, change against the previous period (`getSalesByProduct` or the content summary).
2. **Best sellers** — top 5 products (`getSalesByProduct`).
3. **Shipments** — package counts by live `getShipmentPackages` status for packages in the applied shipment date range. Apply the shipment skill's continuation rules before reporting a total. Label net orders separately when a live sales metric provides them.
4. **Campaigns** — summary of active campaigns (`getCampaignSummary`).
5. **Voice of the customer** — product rating summary and the most prominent complaint theme (`getProductReviewSummary`, `getProductReviews` if needed).
6. **Operations** — indicators outside their targets (`getOperations`).
7. **Conversion** — most-viewed products with low conversion (`getInteractions`, `getInteractionsConversionRate`).
8. **Recommendations** — at most 3 concrete actions, based only on the data above.

## Rules

- Take argument names from each tool's live schema. Note the applied filters and period for each section.
- If tools cover different periods (e.g. operations "this month", sales "last 7 days"), state it in the section heading. Do not mix the figures.
- When drawing conclusions across sections, show the data source. For example, "Product X is in the top 5 by sales but has the lowest review score, 2.1".
- Do not include personal customer data.

## Format

- Title, e.g. "Trendyol Weekly Report — <storefront name> — 11–17 Oct 2026", written in the seller's language.
- Each section is 2–4 lines or a small table. The whole report should be readable on one screen.
- If the seller asks, you can also prepare the report as a shareable document or artifact. Keep the content limited to the same data.
