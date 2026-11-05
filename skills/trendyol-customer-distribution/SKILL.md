---
name: trendyol-customer-distribution
description: Analyzes Trendyol customer and order distributions by city, district, age group, gender, new or returning customers, Trendyol Plus, day and hour, basket value and item-count ranges, plus average order metrics. Use for requests about which cities customers come from, the hours sales happen, the age distribution or the average basket value.
---

# Customer and order distribution

Call `getStorefronts` once and always pass a returned `storefrontCode` (`defaultStorefrontCode` unless the seller picked another) wherever the live schema accepts it; never ask for a code or ID and add no other storefront field ([storefronts.md](../trendyol-seller-plugin/references/storefronts.md)).

## Tool selection

| Dimension | Tool |
| --- | --- |
| City / district / city-district | `getDistributionTypeCity`, `getDistributionTypeDistrict`, `getDistributionTypeCityDistrict` |
| Age group | `getDistributionTypeAgeGroup` |
| Gender | `getDistributionTypeGender` |
| New / returning customers | `getDistributionTypeCustomer` |
| Trendyol Plus | `getDistributionTypeTyplus` |
| Day of week / hour / day×hour | `getDistributionTypeDayOfWeek`, `getDistributionTypeHourRange`, `getDistributionTypeDayOfWeekHourRange` |
| Basket value / item-count range | `getDistributionTypeOrderPriceRange`, `getDistributionTypeOrderItemCountRange` |
| Average order metrics | `getDistributionAverageOrderMetrics` |

## Filter helpers

- Use `getDistributionCity` and `getDistributionDistrict` to turn city and district names into IDs.
- Use `getDistributionBrands` and `getDistributionCategories` for brand and category filters. Do not ask for IDs.

## Flow

1. If one dimension is asked for, call one tool. For a broad request such as "my customer profile", pick at most 3–4 core dimensions (city, age, gender, hour) and state which ones you chose.
2. Take argument names and the date range from the live schema. State the applied filters in the answer.
3. Distributions are aggregated data. Do not draw conclusions about individual customers.

## Presentation

- For each dimension, give the largest 5–10 segments with their share (%). Group the rest as "other".
- For day×hour, highlight the busiest time slots and, if asked, suggest campaign timing.
- End with: period, storefront, filters.
