---
name: trendyol-seller-campaigns
description: Manage Trendyol seller participation in existing campaigns. Use for campaigns the seller can join or has already joined, products eligible for or already in a campaign, campaign approval submissions, campaign prices and removals. Regular listing prices belong to trendyol-product-updates.
---

# Seller campaign participation

Use the [core Seller skill](../trendyol-seller-plugin/SKILL.md) on the authenticated Seller federation. Resolve participation reads and actions from `seller-campaign-mcp` (`campaign.participation`, domain `campaign`). Match the live purpose and schema, not just a name containing “campaign”. If discovery cannot resolve the matching capability, report what is unavailable; do not substitute another provider's tool.

## Decide which skill owns the question

- “Which of my products can I add to the flash campaign?” asks about eligibility here. “How much revenue did the flash campaign generate?” belongs to `trendyol-campaigns-promotions`. A report row is not evidence of enrollment.
- A price, commission or approval **on a campaign product** belongs here. A regular listing price change belongs to `trendyol-product-updates`, catalog approval to `trendyol-product-catalog`, general commission plans to `trendyol-commission-tariffs`, and coupon usage to `trendyol-coupons`.
- Do not ask for a price when checking campaign information or approval status, submitting products without a price step, or removing products.
- Use the campaign report for a standalone “Show me my active campaigns”. If “Show me my campaigns” remains ambiguous in context, ask: “Would you like to see campaigns you can join, campaigns you have joined, or campaign sales performance?” For a mixed request, route each part by its purpose. Campaign creation is outside this skill.

## Choose the read

Open the guide for the requested information. Use the direct Seller reads exposed on this connection and inspect their live schemas. For access or tool exposure questions, see [connection helpers](../trendyol-seller-campaigns/references/connection.md). All names and business fields in these guides are discovery hints; the live schema governs every call.

| Seller wants to see | Guide |
| --- | --- |
| Campaigns open to the seller, their conditions and deadlines | [Available campaigns](../trendyol-seller-campaigns/references/getGroupedAvailableCampaigns.md) |
| Campaigns the seller has joined, active or completed | [Registered campaigns](../trendyol-seller-campaigns/references/getRegisteredCampaigns.md) |
| Whether a chosen campaign has a price step | [Participation options](../trendyol-seller-campaigns/references/getCampaignParticipationOptions.md) |
| Products the seller could add, including variant restrictions | [Available campaign products](../trendyol-seller-campaigns/references/getAvailableCampaignProducts.md) |
| Products already added, their campaign price, commission or status | [Registered campaign products](../trendyol-seller-campaigns/references/getCampaignProducts.md) |
| Status and reason choices for bulk removal | [Removal options](../trendyol-seller-campaigns/references/getCampaignProductRemovalOptions.md) |

Lists start at `page: 0`, with up to ten entries per page. Use the returned `page`, `totalPages` and `totalElements` to continue with the same scope or label the page as partial. Resolve similarly named campaigns by their returned dates and countries before selecting an ID. Apply the [storefront rules](../trendyol-seller-plugin/references/storefronts.md) only to fields the live schema accepts; campaign target countries are not storefront inputs.

## Choose the action by list, selection and price intent

Read the chosen campaign's overview and the relevant product list before changing it. For removal by status, start with the removal options. Do not offer changes to an ended campaign. If the product selection is ambiguous, resolve it before requesting a preview.

Only when setting or changing a price, check that the seller's request or prior context identifies the campaign price. If the target is unclear, ask which price the seller means before any preview, even if only a campaign price action is available. Resolve any uncertainty about the resulting price before previewing the change. Setting a draft price for an eligible listing also submits it for approval. If the seller asked only about price, clarify whether they want to participate.

| Product scope and seller's intent | Guide |
| --- | --- |
| Selected eligible listings, no new price | [Submit selected](../trendyol-seller-campaigns/references/submitSelectedCampaignProducts.md) |
| All eligible matches, no price step | [Submit all](../trendyol-seller-campaigns/references/submitAllCampaignProducts.md) |
| Selected eligible listings at campaign maximum prices | [Maximum price for selected listings](../trendyol-seller-campaigns/references/addSelectedCampaignProductsWithMaximumPrice.md) |
| All eligible matches at campaign maximum prices | [Maximum price for all matches](../trendyol-seller-campaigns/references/addAllCampaignProductsWithMaximumPrice.md) |
| One eligible listing at a seller-specified price | [Set draft price and submit](../trendyol-seller-campaigns/references/setCampaignProductDraftPriceAndSubmit.md) |
| One already registered product at a new campaign price | [Update registered campaign price](../trendyol-seller-campaigns/references/updateRegisteredCampaignProductPrice.md) |
| Only the selected registered products | [Remove selected](../trendyol-seller-campaigns/references/deleteSelectedCampaignProducts.md) |
| All registered products with the chosen statuses | [Remove by status and reason](../trendyol-seller-campaigns/references/deleteAllCampaignProductsByStatus.md) |

Follow the [mutation guard](../trendyol-seller-plugin/references/mutation-guard.md): match exactly one admitted descriptor in live `mutation.actions[]` and invoke its discovered federation public tool with business fields only. The gateway owns private prepare/submit; they are not separate seller tasks. If only reads are available, keep the change pending. For `CONFIRMATION_REQUIRED`, show the preview and its required confirmation phrase exactly as returned for TYPED_PHRASE, hide `requestState` and wait for a new seller response; continue or decline on the same tool with unchanged business arguments as the guard specifies.

Report the returned outcome: “submitted for approval” or “operation started” does not mean every product was approved or removed. For actual product status, re-read the registered products. On an uncertain outcome, follow the guard without automatically retrying or switching tools.
