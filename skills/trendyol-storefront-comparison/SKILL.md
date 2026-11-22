---
name: trendyol-storefront-comparison
description: Compares storefronts for Trendyol sellers who sell in more than one country, showing sales, revenue, order, campaign and operations metrics side by side per country. Use for requests about sales by country, comparing Türkiye with Romania, differences in market performance, or international performance.
---

# Storefront comparison

## Availability

- Call `getStorefronts` first and compare only the storefronts it returns, following [storefronts.md](../trendyol-seller-plugin/references/storefronts.md).
- One storefront returned: say that this connection serves only that market, offer its analysis, and offer a destination-country breakdown with `getSalesByCountry` if the seller wants country detail. Do not present destination rows as origin storefronts.
- Several returned: map the countries the seller named to their `code`; if none were named, ask by country name. Never ask for codes or IDs.

## Calls

- Tool names in this skill are discovery hints, not a fixed inventory. Call a tool only when the live tool list contains it and take its arguments from its live schema; if a hinted tool is not listed, say that the capability is unavailable through this connection.
- One call per storefront with its explicit `storefrontCode`, using the same metric, period and filters for every column. Keep the results separate.
- For an aggregate destination breakdown inside one storefront, a single `getSalesByCountry` call is enough.
- An unknown code fails instead of falling back to a default: the direct tool rejects it during schema validation (the value must be one of the allowed values). Re-read `getStorefronts` instead of retrying.

## Currency

- Show each market's amounts in its own currency, taken from the result fields.
- Do not convert currencies. If the seller asks and provides the exchange-rate source, you may convert; state the source and its date.

## Presentation

- Table: metric rows, storefront columns (TR, RO, ...). Below it, the period and filters of each column.
- When interpreting, compare shares and changes within each storefront. Do not directly compare absolute amounts in different currencies.
