# Campaigns the seller can join

“Show me the campaigns I can join and the deadline for each.” Discover the read `getGroupedAvailableCampaigns`. Its business input is `page` (starts at 0); grouping, ordering and the ten-campaign page size are supplied by the service.

Keep the order of `groups` and their returned Turkish titles. For each relevant campaign, use the returned title, target zones, discount/participation terms, price range and currency, eligible product count, and dates. `lastJoinDate` is the participation deadline; `endDate` is the campaign end. A missing date or price is not zero.

This list does not establish that the seller already joined. For “Which of my products can I add to this campaign?”, take the chosen campaign's `id` to the available-products read; do not treat its eligible count as a product list.
