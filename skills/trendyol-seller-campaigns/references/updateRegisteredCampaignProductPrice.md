# Update one registered product's campaign price

“Change the campaign price of the product I've already added to TRY 199.” Match `updateRegisteredCampaignProductPrice` only when `priceRequired: true` and the product is already registered. An ended campaign or a `CROSS_BORDER` / `TARGET` view blocks the update. Do not redirect the change to the normal catalog price.

Use `campaignId`, the registered row's numeric `id` as `supplierCampaignProductId`, the seller's positive `price`, and the source `page` when applicable. Compare with the row's `price`, not its `salePrice` or `maxPrice`. If the price is unchanged, report that no change is needed. If the row or its current price cannot be verified, do not prepare a replacement update.

The preview identifies the product and shows old price → proposed campaign price. A successful submission sends that change for approval; it does not prove approval or change the store-wide listing price.
