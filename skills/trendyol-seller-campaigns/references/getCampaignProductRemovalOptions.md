# Choices for removal by status

“I want to remove all pending products from the campaign.” First discover `getCampaignProductRemovalOptions`. It takes no campaign business fields (`{}`) and returns a `question`, `statuses` and `reasons`; it does not list products or remove anything.

Show the question with both lists of Turkish `value` labels. Wait for one or more statuses (possibly all offered statuses) and exactly one removal reason. Map those labels back to the corresponding returned `type` codes. Do not assume a default reason or use a literal “ALL” in place of the offered codes. If either list has no selectable values, stop.

These choices define the scope of the later preview, not confirmation to execute it. Removal of individual rows chosen by the seller uses their registered product IDs instead.
