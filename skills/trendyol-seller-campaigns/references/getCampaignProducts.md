# Products already registered in one campaign

“What are the campaign price, commission and approval status of the product I added?” Discover `getCampaignProducts` with `campaignId` and `page`. It lists registered rows; it does not search the seller's full catalog or list products available to add.

Identify the row by its returned name and barcode. Report campaign `price`, `campaignCommission` and `status` as returned. Relay any commission lookup warning and mark missing rates as unavailable. Keep `maxPrice`, `salePrice` and `minimumSalePrice` distinct from the current campaign price; never fill a missing rate from a general commission tariff.

For a subsequent change, retain the campaign, source page and numeric row `id`: it is the `supplierCampaignProductId` used to update or remove that registration. The row's string `listingId` and its barcode cannot replace it.
