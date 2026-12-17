# Scope of a read

Ask for the shortest period, the fewest rows and the tightest filters able to answer the question. Every period is read in Türkiye local time. Relative dates, such as last week, are worked out in that local time, and the answer names the period.

The account is known from the sign-in. Tool arguments never hold a Seller ID or anything that belongs to sign-in.

Pass the `storefrontCode` that `getStorefronts` returned in every tool whose live schema has that field, taking `defaultStorefrontCode` if the seller has not chosen a storefront. Send no other storefront field, and never ask the seller to type a code. The details are in [storefronts.md](storefronts.md).

Keep everything the result returns about the business outcome, with its error details and page details. A call that succeeds says nothing about whether all rows came back.
