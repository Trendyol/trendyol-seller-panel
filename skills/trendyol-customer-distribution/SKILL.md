---
name: trendyol-customer-distribution
description: Analyzes Trendyol customer and order distributions by city, district, age group, gender, new or returning customers, Trendyol Plus, day and hour, basket value and item-count ranges, plus average order metrics. Use for requests about which cities customers come from, the hours sales happen, the age distribution or the average basket value.
---

# Customer and order distribution

Call `getStorefronts` once and always pass a returned `storefrontCode` (`defaultStorefrontCode` unless the seller picked another) wherever the live schema accepts it; never ask for a code or ID and add no other storefront field ([storefronts.md](../trendyol-seller-plugin/references/storefronts.md)).

## Tool selection

Tool names in this skill are discovery hints, not a fixed inventory. Call a tool only when the live tool list contains it and take its arguments from its live schema; if a hinted tool is not listed, say that the capability is unavailable through this connection.

| Dimension | Tool hint |
| --- | --- |
| City, district, city-district, age group, gender, new / returning customers, Trendyol Plus, day of week, hour, day×hour, basket value, item-count range | `getDistributionReport` — pick the dimension from the values its live schema lists |
| Average order metrics | `getDistributionAverageOrderMetrics` |

A dimension the live schema does not list cannot be reported; say so and do not fill it in with estimates.

## Filter helpers

- Use `getDistributionCity` and `getDistributionDistrict` to turn city and district names into IDs.
- Use `getDistributionBrands` and `getDistributionCategories` for brand and category filters. Do not ask for IDs.

## Flow

1. If one dimension is asked for, make one call. For a broad request such as "my customer profile", pick at most 3–4 core dimensions (city, age, gender, hour) and state which ones you chose.
2. Take argument names and the date range from the live schema. State the applied filters in the answer.
3. Distributions are aggregated data. Do not draw conclusions about individual customers.

## Presentation

- For each dimension, give the largest 5–10 segments with their share (%). Group the rest as "other".
- For day×hour, highlight the busiest time slots and, if asked, suggest campaign timing.
- End with: period, storefront, filters.
