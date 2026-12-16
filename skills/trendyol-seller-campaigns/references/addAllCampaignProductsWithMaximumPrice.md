# Apply maximum prices to all eligible matches

“Submit all eligible products with ‘Red Coat’ in the title at their maximum campaign prices.” Match `addAllCampaignProductsWithMaximumPrice` for `priceRequired: true` and an explicit maximum-price intent. If the seller just says “submit them all” in a priced campaign, clarify the price effect first.

Use `campaignId` and `filters` with only `categoryIds`, `brandIds`, `productTitle` or `barcode` as applicable. A model-code filter from browsing cannot be silently dropped; `page`, `listingIds` and a manual `price` do not describe this bulk scope. Use `{}` for filters only if the seller wants all eligible products without restriction.

Show the filters, verified `totalElements` and maximum-price effect across **all pages**. If the total is unknown or exceeds 350, ask for a narrower supported scope. If there are no matches, report that without widening the filter. After confirmation distinguish the started operation from approvals of individual products.
