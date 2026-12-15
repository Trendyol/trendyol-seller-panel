---
name: trendyol-seller-rate-card-list
description: Read Trendyol Product Commission Tariff (Ürün Komisyon Tarifesi / rate card) groups and eligible products, including price tiers (barems), divided 3+4 day vs 7-day windows, and current scheduled prices. Use when the seller asks about product commission tariff groups, products inside a rate card tariff, tariff price brackets (barems), or eligible products before setting scheduled tariff prices — not for general commission reports, commission earnings summaries, or Trendyol Plus tariffs.
---

# Product commission tariffs (rate card)

Apply the [core Seller skill](../trendyol-seller-plugin/SKILL.md), [read workflow](../trendyol-seller-plugin/references/seller-read-workflow.md), and [storefront rules](../trendyol-seller-plugin/references/storefronts.md).

Use this skill for **Ürün Komisyon Tarifesi (rate card)** group and product lookups. For commission earnings summaries, historical commission reports, or Trendyol Plus tariffs, use `trendyol-commission-tariffs` instead.

“Bu barkodun komisyon tarifesi ne?” can also refer to the barcode's commission plan report. Use the conversation to resolve this before looking up a group. If the target is still unclear, ask whether the seller wants the plan report or the eligible group's price tiers. For the report, use `trendyol-commission-tariffs`.

If the live connection does not list the tariff group reads, say that tariff groups and price tiers are not available through this connection. Offer the commission plan report as a different source, not as a replacement for the tiers.

## 1. Discover and list tariff groups first

Use Claude tool discovery on the current Seller connection to find the separately exposed Scout reads in the full catalog. Inspect the live schema and call the exact direct tool. Follow the [read workflow](../trendyol-seller-plugin/references/seller-read-workflow.md) for pagination and completeness.

- **Always call `getRateCardGroups` first** to discover available tariff groups (`groupId`, `startDate`, `endDate`, `rateCardPriceGroupType`, `rateCardPriceGroupTypeMeaning`, `divisionDates`).
- **Stop if no group is returned:** if `getRateCardGroups` returns no groups, do not call `getRateCardProducts`. Tell the seller there are no active or available product commission tariff groups to query.
- If multiple groups exist and the seller did not specify which one, either pick the clearly matching group by date/window or list the available groups (dates in Türkiye time `dd.MM.yyyy HH:mm` and `SINGLE` vs `DIVIDED` type) and ask which group to inspect.

## 2. Read products in the selected group

Call `getRateCardProducts` with the required `rateCardPriceGroup` (`groupId`) and only filters supported by the live schema (`page`, `barcode`, `name`, `code`, `contentId`, `brandIds`, `categoryIds`, `stockFilter`, `suggestedFilter`).

- Page size is fixed at 10 and results are ordered by `SUGGESTED` (do not send `size` or `sortFilter`).
- Send `suggestedFilter: true` only when the seller asks for suggested/recommended products; never send `suggestedFilter: false`.
- Resolve brand and category names through discovered helper reads when needed; do not ask the seller for IDs.
- **Variants (`hasMoreVariants`):** when a product has more than 5 variants, `getRateCardProducts` does not return all of them in a general list response and sets `hasMoreVariants: true`. Whenever `hasMoreVariants: true` is returned, explicitly tell the seller that this product has more variants/barcodes than shown and offer to fetch all of them with a separate single-product request. If the seller wants to see all variants (or a specific variant is missing), call `getRateCardProducts` again with the same required tariff group and that product's `contentId` as the sole product selector. Check the original scope before including the returned variants.

## 3. Interpret price tiers (barems) and divided commissions accurately

- **Barem / `rateCardPrice` rules (do not invert):**
  - `firstPrice`: first tier — **this price and above** (`>= firstPrice`).
  - `secondPrice`: second tier — **this price and below** (`<= secondPrice`).
  - `thirdPrice`: third tier — **this price and below** (`<= thirdPrice`).
  - `fourthPrice`: fourth tier — **this price and below** (`<= fourthPrice`).
- **Divided vs full duration (`SINGLE` vs `DIVIDED` and `divisionCommissions`):**
  - `SINGLE` means the tariff group is not split into sub-periods.
  - In a `DIVIDED` group, check each variant's `divisionCommissions`. Both section keys allow first 3 days, last 4 days or full duration. If the variant exposes only `FIRST_SECTION`, offer the first 3 days or full duration. If it exposes only `SECOND_SECTION`, offer the last 4 days or full duration. If it exposes only `FULL_DURATION`, offer full duration alone. Missing section data in a divided group leaves split eligibility unknown.
  - For a commission rate during a section, include the matching returned section rates and any full-duration rates covering those dates. Label the source period for each rate and distinguish applicability during those days from eligibility to schedule only those days.
  - Commission values in `divisionCommissions` are read-only display data, never write inputs.
- Report prices in TL (TRY), dates in Türkiye time (`dd.MM.yyyy HH:mm`), and any existing `scheduledPrices` exactly as returned.

Use `trendyol-seller-rate-card-scheduled-price-create` when the seller explicitly requests a tariff schedule. For the commission on a registered campaign product, use `trendyol-seller-campaigns`.

## Output

Present a compact table showing product/variant (barcode, size/color if relevant), current selling/discounted price, `rateCardPrice` tiers (with clear `>=` for `firstPrice` and `<=` for `secondPrice`/`thirdPrice`/`fourthPrice`), applicable `divisionCommissions` / window type (`SINGLE` or `DIVIDED` 3+4 days), and existing `scheduledPrices`. End with the selected group period, applied filters, page/completeness, and whether `hasMoreVariants` was truncated.
