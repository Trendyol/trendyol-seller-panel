# Price step and scope of one campaign

“Do I need to enter a price when adding a product to this campaign?” Discover `getCampaignParticipationOptions` with the chosen `campaignId`. If two campaigns share a title, resolve the selection by dates and countries first.

Read `priceRequired`, campaign dates and, when returned, `targetType`, `sourceStorefrontId`, `targetStorefrontIds` and `crossBorderView`. `priceRequired: false` has no maximum-price or manual-price step. When `true`, distinguish maximum price from a seller-specified price; selected submission without a new price is a distinct operation. Do not infer a price mode if the flag is missing.

This read neither enrolls the seller nor proves a write is available. A `CROSS_BORDER` / `TARGET` view blocks registered-price updates and removals; relay the restriction rather than selecting another storefront.
