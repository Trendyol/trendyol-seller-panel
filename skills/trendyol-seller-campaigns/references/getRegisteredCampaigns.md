# Campaigns the seller has joined

“Show me the campaigns I have joined.” Discover `getRegisteredCampaigns`. Previous participation does not mean the campaign has ended. If no period was specified, call without `dateFilter`, show the returned `question` and wait. A question-only response is not an empty list.

When the seller already chose, call directly with `NOT_FINISHED` for active, `PAST` for completed, or `ALL` for both. Use the same `dateFilter` with each subsequent `page`. Show the returned `listLabel`, campaign title, countries, dates, and labeled `productStatuses` counts. The active group includes upcoming campaigns. For campaigns running today check each row’s dates or dateStatus. Preserve “-” for an ended campaign; it is not a count of zero.

Use the chosen campaign's `id` to read its products. Neither the list of joinable campaigns nor campaign sales reports prove enrollment.
