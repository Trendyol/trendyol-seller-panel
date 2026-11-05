---
name: trendyol-orders-shipments
description: Reviews Trendyol shipment packages and order status for the last 7 days, covering package counts and per-storefront lists for the statuses the live schema supports. Use for requests about how many orders came in today, orders not packed yet, undelivered packages or orders that still need to be shipped.
---

# Orders and shipping

## Core rules

- Take argument names from the live `getShipmentPackages` schema.
- Call `getStorefronts` once and always pass a returned `storefrontCode` (`defaultStorefrontCode` unless the seller picked another) wherever the live schema accepts it; never ask for a code or ID and add no other storefront field ([storefronts.md](../trendyol-seller-plugin/references/storefronts.md)).
- Show personal data such as the buyer's name, address and phone only when the task requires it, and only to the minimum extent ([privacy.md](../trendyol-seller-plugin/references/privacy.md)).

## Scope limits

- Only the **last 7 days** can be queried. If an older period is requested, state the limit plainly and offer the last 7 days.
- Take the supported statuses exclusively from the live schema. A status the schema does not list cannot be reported with this tool; say so and do not fill it in with estimates.

## Flow

1. Map the seller's intent to a status listed in the live schema. If several statuses are requested, query each one and show them separately.
2. If a **count** is asked for, use `fetchAll` and take the total from the number the tool returns.
3. If a **list** is asked for, show the first page. If `continuation.nextCall` is present, call the next page exactly as given, without changing the arguments. If the seller asked for "all", finish the pages.
4. If `getStorefronts` returns several storefronts and the seller asks for all of them, call once per storefront with its own `storefrontCode` and keep each storefront's results separate.

## Presentation

- Summary line in the seller's language, e.g. "In the last 7 days, 42 packages are in <status> status on <storefront name>. The oldest is from 15 Oct 09:12."
- Table: package number, order date, item count, carrier, status. Do not add buyer information unless asked.
- End with: date range, status filter and completeness.
- Base delay risk only on the returned dates. Do not invent deadline rules.
