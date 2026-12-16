# Apply maximum prices to selected eligible products

“Set only the two variants I selected to their maximum campaign prices and submit them for approval.” Match `addSelectedCampaignProductsWithMaximumPrice` when the overview returns `priceRequired: true`. If there is no price step, explain that maximum pricing is unavailable; do not silently submit the products without a price change.

Use `campaignId`, 1–10 explicit `listingIds` from the same available-products page, and the source `page` and `modelCode` when used. Match the seller's variants and check restrictions. The campaign supplies each maximum; a seller-entered `price` is not an input to this action.

The preview should identify the selected products and the maximum-price effect. No other rows are in scope. Report that the operation started when that is the returned result; do not promise a final price or approval status.
