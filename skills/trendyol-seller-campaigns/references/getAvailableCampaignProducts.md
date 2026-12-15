# Products the seller could add

“Which variants of this model can I add to the campaign?” Discover `getAvailableCampaignProducts` with `campaignId`, `page` and the relevant optional filters: `modelCode`, `categoryIds`, `brandIds`, `productTitle`, `barcode`. These are read filters; a later action may support fewer fields.

Show the returned `productName`, `barcode`, variant `size`, `sellingPrice` and `campaignMaxPrice` as distinct fields. Interpret `restrictedReason`: `ALREADY_ADDED` means already in this campaign, `ALREADY_ADDED_OTHER_CAMPAIGN` means already in another campaign, `RESTRICTED` is a restriction with no more specific reason returned. Do not invent a reason or select a restricted variant.

Retain the exact string `listingId`, source page and any `modelCode` for a later selection. A model row without an identifiable listing is not an actionable variant. With a positive total and no visible listings, narrow by the seller's model code instead of reporting no eligible products. Reading a page does not authorize submitting it.
