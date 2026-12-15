# Remove all registered products with chosen statuses

“Remove all products awaiting approval from the campaign.” Match `deleteAllCampaignProductsByStatus`. First use `getCampaignProductRemovalOptions`, present the returned question and both lists of labels, then wait for the seller's choices. One visible page cannot establish the full removal scope.

Use `campaignId`, `statuses` (one or more selected `type` codes) and `reason` (exactly one selected reason's `type`). Do not send translated labels or product IDs. If either list is empty, a choice is missing, or a code is no longer offered, stop and ask for a valid choice from current options. An ended campaign or a cross-border target view blocks removal.

Before confirmation, name the campaign, selected status labels and removal reason. This applies to every matching registration across pages. A selection is not confirmation. Report only the returned result; “operation started” does not say how many products were removed.
