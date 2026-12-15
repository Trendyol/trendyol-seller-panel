# Submit selected products without setting a price

“Submit these two products for campaign approval without changing their prices.” Match the live public action for `submitSelectedCampaignProducts`. This applies to explicit selections in either price mode. It does not set maximum prices or submit every matching product.

Use the chosen `campaignId` and `listingIds` for 1–10 eligible variants from the same available-products page. Preserve `page` and any `modelCode` used to resolve those variants. If a selected listing is restricted or cannot be verified in that scope, clarify the selection instead of sending the rest.

The preview should identify only the selected products and say that no new price will be entered. After confirmation, report the returned submission outcome; “operation started” does not mean the products were approved.
