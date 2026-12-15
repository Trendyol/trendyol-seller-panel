# Submit all matches without a price step

“This campaign has no price step. Submit all eligible products from this brand for approval.” Match `submitAllCampaignProducts` only for `priceRequired: false`. No maximum-price change is part of the seller's request.

Use `campaignId` and `filters`; the supported bulk filters are `categoryIds`, `brandIds`, `productTitle` and `barcode`. Use an empty filter object only for an explicitly unfiltered scope. The action has no `page`, `modelCode` or `listingIds` business input. Never omit an unsupported filter to make the request fit.

Show the actual filters and returned `totalElements`: all matches across pages are in scope, not just the ten visible rows. Zero matches is not permission to broaden the search. If the total cannot be verified or exceeds the 350-product limit, keep the request pending and ask for a supported narrower scope. Report dispatch, not a count of approved products.
