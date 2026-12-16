# Set one draft campaign price and submit

“I haven't added this variant yet. Submit it to the campaign at TRY 199.” Match `setCampaignProductDraftPriceAndSubmit` only for one eligible available listing and `priceRequired: true`. An already registered product belongs to the registered-price update; this is not the regular catalog price.

Use `campaignId`, the available row's string `listingId` and the seller's positive `price`. Preserve the source `page` and any `modelCode`. If the product is restricted, cannot be resolved, or the requested price is outside the live schema, keep the change pending.

The preview covers both effects under one confirmation: write the draft campaign price, then send this listing for approval. If the second step is uncertain, the draft may already have been written. Tell the seller what remains unknown and check current state without automatically repeating either step.
