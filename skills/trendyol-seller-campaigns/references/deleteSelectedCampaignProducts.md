# Remove selected registered products

“Remove only the two products I selected from the campaign.” Match `deleteSelectedCampaignProducts`. Read the selected campaign's registered products and use `campaignId` plus 1–10 numeric row IDs in `supplierCampaignProductIds`. The selected registrations may span pages in the same campaign and `page` is optional. A barcode or an available listing's string `listingId` is not a registration ID.

If any requested record cannot be verified, do not silently remove the remainder. An ended campaign or a cross-border target view blocks removal. There is no status or reason selection for this action; it affects only the named registrations, not the store's catalog listings.

The preview should name the exact products being removed from this campaign. If the result says removal started, report that; use a subsequent registered-products read for the actual product state rather than claiming a deletion count.
