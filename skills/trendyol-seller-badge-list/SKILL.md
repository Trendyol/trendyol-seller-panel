---
name: trendyol-seller-badge-list
description: Read Trendyol Advantageous Product Badge (Avantajlı Ürün Etiketi) groups, eligible products, storefront badge price thresholds and discount opportunities. Use for 1-, 2- or 3-star storefront badges and their qualifying prices.
---

# Advantageous product badges (badge list)

Apply the [core Seller skill](../trendyol-seller-plugin/SKILL.md), [read workflow](../trendyol-seller-plugin/references/seller-read-workflow.md), and [storefront rules](../trendyol-seller-plugin/references/storefronts.md).

Use this skill for **Avantajlı Ürün Etiketi (storefront badge / starred product)** group and product lookups. For Product Commission Tariffs (rate cards) use `trendyol-seller-rate-card-list`; for campaign participation use `trendyol-seller-campaigns` and for campaign or flash-sale performance use `trendyol-campaigns-promotions`. Customer ratings and star reviews belong to `trendyol-reviews`. Use `trendyol-seller-badge-scheduled-price-create` for an explicit badge price schedule.

If “3 yıldızlı ürünlerimi göster” could refer to a badge or a customer rating, ask which the seller means before any group lookup. For customer ratings use `trendyol-reviews`. If the seller already specified the badge or the conversation establishes it, carry the requested tier into the product lookup.

If the live connection does not list the badge reads, say that badge groups are not available through this connection. Do not derive a badge from prices, reviews or another report.

## 1. Understand storefront badge tiers (yıldızlı ürünler)

These badges are **storefront badges** displayed directly on the product listing to customers on Trendyol. Each variant's `badgePrice` defines the price thresholds (all in TL / TRY):

- **`oneStarPrice` and below (`<= oneStarPrice`):** 1-star — **Avantajlı Ürün Etiketi** (`ONE_STAR`).
- **`twoStarPrice` and below (`<= twoStarPrice`):** 2-star — **Çok Avantajlı Ürün Etiketi** (`TWO_STAR`).
- **`threeStarPrice` and below (`<= threeStarPrice`):** 3-star — **Süper Avantajlı Ürün Etiketi** (`THREE_STAR`).
- **`referencePrice`:** Reference price used for badge calculation.

Badge groups have no 3-day / 4-day split sections (`divisionType` does not apply to badges).

## 2. Discover badge groups first

Use Claude tool discovery on the current Seller connection to find the separately exposed Scout reads in the full catalog. Inspect the live schema and call the exact direct tool. Follow the [read workflow](../trendyol-seller-plugin/references/seller-read-workflow.md) for pagination and completeness.

- **Always call `getBadgeGroups` first** to discover available badge groups (`groupId`, `startDate`, `endDate` in Türkiye time `dd.MM.yyyy HH:mm`).
- **Stop if no group is returned:** if `getBadgeGroups` returns no groups, do not call `getBadgeProducts`. Tell the seller there are no active or available advantageous product badge groups to query.
- If multiple groups exist and the seller did not specify which one, either pick the clearly matching group by date or list the available groups and ask which one to inspect.

## 3. Clarify scope and read badge products

Once the seller has selected storefront badges, clarify the status filter only if the request leaves it open. For an explicit tier, use the corresponding filter directly.
- Ask whether they want **all products eligible in the badge tariff group** (`status: "ALL"`), **only products currently holding at least a 1-star storefront badge** (`status: "HAS_BADGE"`), a specific tier (`ONE_STAR`, `TWO_STAR`, `THREE_STAR`), or **products without a badge yet** (`HAS_NOT_BADGE`, optionally filtered by `badgeQuickWin` TL discount).

Call `getBadgeProducts` with the required `badgePriceGroup` (`groupId`) and only filters supported by the live schema (`page`, `barcode`, `name`, `code`, `contentId`, `brandIds`, `categoryIds`, `stockFilter`, `status`, `badgeQuickWin`):

- Page size is fixed at 10 and results are ordered by `ORDER_COUNT` (best-selling first; do not send `size` or `sortFilter`).
- `status` values: `ALL`, `HAS_BADGE` (any badge / at least 1 star), `HAS_NOT_BADGE` (no badge), `ONE_STAR` (Avantajlı), `TWO_STAR` (Çok Avantajlı), `THREE_STAR` (Süper Avantajlı).
- `badgeQuickWin`: optional TL amount to find products that can earn a badge with a price reduction up to that amount.
- Resolve brand and category names through discovered helper reads when needed; do not ask the seller for IDs.
- **Variants (`hasMoreVariants`):** when a product has more than 5 variants, `getBadgeProducts` does not return all of them in a general list response and sets `hasMoreVariants: true`. Explicitly inform the seller when `hasMoreVariants: true` and offer to fetch all variants with a separate single-product `getBadgeProducts` call with the same required badge group and `contentId` as the sole product selector. Check the original scope before including additional variants.

## Output

Present a compact table showing product/variant (barcode, size/color if relevant), current selling/discounted price, the requested status filter, `badgePrice` thresholds (`oneStarPrice`, `twoStarPrice`, `threeStarPrice`, `referencePrice`), and any existing scheduled prices. Report a variant’s current badge only when the response explicitly establishes it at variant level. A group status filter selects products. Thresholds or a future scheduled price alone cannot establish a current badge. End with the selected group period, applied filters (`status`, `stockFilter`, `badgeQuickWin`), page/completeness, and whether `hasMoreVariants` was truncated.
