---
name: trendyol-coupons
description: Reads Trendyol seller coupons and their performance across demand, collect-to-win, follow-to-win and comment-to-win types. Use for requests about my coupons, active coupons, how much a follow-to-win coupon was used or coupon performance.
---

# Coupons

Call `getStorefronts` once and always pass a returned `storefrontCode` (`defaultStorefrontCode` unless the seller picked another) wherever the live schema accepts it; never ask for a code or ID and add no other storefront field ([storefronts.md](../trendyol-seller-plugin/references/storefronts.md)).

## Coupon types

Tool names in this skill are discovery hints, not a fixed inventory. Call a tool only when the live tool list contains it and take its arguments from its live schema; if a hinted tool is not listed, say that the capability is unavailable through this connection.

| Type | Tool hint |
| --- | --- |
| Demand coupons | `getDemandCoupons` |
| Collect to win | `getCollectToWinCoupons` |
| Follow to win | `getFollowToWinCoupons` |
| Comment to win | `getCommentToWinCoupons` |

## Flow

1. If the seller named a type, call only that tool.
2. For a general "my coupons" request there are two options: ask for the type, or call all four tools and show each type under its own heading. Call all four for a quick overview; ask for the type when a specific analysis is requested.
3. Take argument names, date and status filters from the live schema. State the applied filters in the answer.
4. Check completeness on paginated results. Give a count only from the total the tool returns.

## Presentation

- Per type: coupon name or code, status, validity dates and, if available, usage and spend metrics.
- Use the same period when comparing types.
- If a type returns empty, say "no coupons of this type". Do not confuse an error with an empty result.
- If creating or editing coupons does not exist as an action in the live catalog, state clearly that you cannot do it.

For participation in a coupon-themed campaign, use trendyol-seller-campaigns.
