---
name: trendyol-orders-shipments
description: Review Trendyol shipment packages, including package counts, preparation queues, delivery status, and delay risk. Use for packages awaiting preparation, undelivered shipments, or orders that still need shipping action.
---

# Orders and shipping

## Core rules

- `getShipmentPackages` is a discovery hint, not a fixed inventory entry. Call it only when the live tool list contains it and take its arguments from its live schema; if it is not listed, say that the capability is unavailable through this connection.
- Call `getStorefronts` once and always pass a returned `storefrontCode` (`defaultStorefrontCode` unless the seller picked another) wherever the live schema accepts it; never ask for a code or ID and add no other storefront field ([storefronts.md](../trendyol-seller-plugin/references/storefronts.md)).
- The shipment service excludes buyer names, addresses, contact details, and tax and identity numbers at every detail level. If requested, explain that those fields are unavailable through the shipment tool. [Privacy rules](../trendyol-seller-plugin/references/privacy.md)

## Scope limits

- The queryable period is limited. Take the limit from the live `getShipmentPackages` schema and description; do not assume a number of days. If the seller asks for an older period, state the limit plainly and offer the supported range. Never shorten the period silently.
- Take the supported statuses exclusively from the live schema. A status the schema does not list cannot be reported with this tool; say so and do not fill it in with estimates.
- The shipment window filters `originShipmentDate`. `orderDate` is available for display, and status filters match the returned package status. A date window combined with `Delivered` does not count deliveries that occurred within that window.

## Flow

1. Map the seller's intent to a status listed in the live schema. If several statuses are requested, query each one and show them separately.
2. For package counts, use a supported count path or `fetchAll`. When using `fetchAll`, follow the returned continuation and sum each call's `data.total` once, then report the full count only when the scan is complete. Rich result truncation can coexist with an exact package count.
3. Count distinct orders within that shipment scope only when all package identities have an `orderNumber` and the full scan and identity list are complete. Deduplicate by `orderNumber` across continuations in each storefront. If asked how many orders were created in a period, look for a live read whose date filter and metric match that request. Use a net-order metric only for net orders; if no matching read is available, state the limit.
4. For a list, show the first page or finish all pages if requested. Pass the returned continuation arguments unchanged.
5. If `getStorefronts` returns several storefronts and the seller asks for all of them, query each storefront with its own `storefrontCode` and keep each storefront's results separate.

## Presentation

- Lead with the package count and its scope. For example, "42 Trendyol Türkiye packages that originated on 9–15 October currently have the requested status."
- Show the returned package and order numbers, order creation date, shipment status, and tracking number when relevant.
- End with the applied shipment date range, status filter, storefront, and completeness.
- Base delay risk only on the returned dates. Do not invent deadline rules.
