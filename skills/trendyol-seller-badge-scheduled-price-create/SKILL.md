---
name: trendyol-seller-badge-scheduled-price-create
description: Preview and create Trendyol Advantageous Product Badge (Avantajlı Ürün Etiketi / starred product badge) scheduled prices with seller confirmation before execution. Use when the seller wants to set, schedule, or apply a badge price for products in a badge group — not for regular catalog price/stock updates or product commission tariff (rate card) scheduled prices.
---

# Badge scheduled price create

Apply the [core Seller skill](../trendyol-seller-plugin/SKILL.md) and [mutation guard](../trendyol-seller-plugin/references/mutation-guard.md). Every change follows **capability check → action discovery → current-value read → one exact public action tool → gateway-selected elicitation or guarded chat continuation → result reporting**.

Use this skill only for **Avantajlı Ürün Etiketi (storefront badge)** scheduled price creation. For a registered campaign price use `trendyol-seller-campaigns`. For regular product price/stock updates use `trendyol-product-updates`; for Product Commission Tariff (rate card) scheduled prices use `trendyol-seller-rate-card-scheduled-price-create`.

Require a scheduled badge price request or established badge pricing context. If this is the only available price action and the target is unclear, ask which price the seller means before any preview.

Use Claude tool discovery on the current Seller connection to find the separately exposed Scout reads in the full catalog. Inspect the live schema and call the exact direct tool. Follow the [read workflow](../trendyol-seller-plugin/references/seller-read-workflow.md) for pagination and completeness.

## Resolve the action and the full selection

Follow the [mutation guard](../trendyol-seller-plugin/references/mutation-guard.md). Require the current session to advertise an executable `seller.mutation` descriptor for the selected Scout action (hints: `scout.badge.scheduled-price`, `setBadgeScheduledPrices`). Inspect its exact public tool, digest, live schema and confirmation policy. If it is unavailable, report that limitation.

Resolve the group and products using [trendyol-seller-badge-list](../trendyol-seller-badge-list/SKILL.md). Read `getBadgeGroups` first. Select the exact group by its returned identity and period. If several groups still match, ask the seller to choose by their displayed dates. If none match, report that result.

Read `getBadgeProducts` in that group for each requested barcode. If `hasMoreVariants` hides a target, repeat the product read with the same group and the product's `contentId` as the sole product selector. Preserve the original selection and verify eligibility for each requested variant. If any barcode remains unresolved, identify it and ask whether to proceed with a specified smaller selection before preparing anything.

Read the current `sellingPrice` (TSF), price thresholds and existing schedules. Resolve the seller's exact amount, chosen threshold or explicit pricing rule for every variant. Ask for a price or rule if it is missing. Verify that each target price is positive and strictly below that variant's current selling price in TRY. The preview's price warning does not establish eligibility.

## Validate the requested schedule

Resolve a chosen 1-, 2- or 3-star threshold from that variant's returned `badgePrice`. A planned price does not establish that a badge is currently displayed. In the selected group, show the affected schedule and its verified group dates. This action upserts one price per barcode and has no split sections. Omit `divisionType`. The current limit is 100 barcode rows.

Apply the live item limit. If the request exceeds it, show the full count and a proposed division into batches. Each accepted batch gets a separate preview and confirmation. Stop after a failed, declined or uncertain batch and report the remaining scope. To replace an existing price use this same action. The present Scout catalog supports creation and replacement. A request for outright cancellation requires a separately discovered cancellation action or Seller Center.

## Confirm and report

Invoke only the descriptor's public action with the verified `badgePriceGroup` and `barcodes` in its live schema. Let the gateway handle elicitation or the guarded chat continuation in the shared mutation guard. On `CONFIRMATION_REQUIRED`, show the returned confirmation prompt and bounded preview, then wait for the seller's new response. Keep the exact business arguments and opaque state in the pending tool context.

For `COMPLETED`, match each result to the requested barcode and report successes and failures with their returned reasons. Identify any missing or mismatched result as unverified. For `UNCERTAIN`, use the group product read to inspect current schedules. Never retry automatically.
