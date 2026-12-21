
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/Trendyol/trendyol-seller-panel/badge)](https://scorecard.dev/viewer/?uri=github.com/Trendyol/trendyol-seller-panel)
# Trendyol Seller Center for Claude

Trendyol Seller Center connects your Trendyol marketplace seller account to Claude. Ask about your store in plain language: sales and revenue, orders and shipments, your product catalog, campaigns, coupons, reviews, customers, commissions, operations quality and live performance. Claude can also prepare price, stock and archive changes and, when your connection offers them, campaign participation and scheduled tariff or badge prices. Every change is shown as a preview first and is applied only after you confirm it.

The plugin is published by Trendyol. The current connection serves the Trendyol Türkiye marketplace.

## What you need

- A Trendyol seller account with access to the Trendyol Seller Center.
- Claude on desktop or on the web. If you use Claude through your company, an Owner may first need to make the connector available to your organization.

## Connect your account

The plugin brings one connector, shown as trendyol-seller. Connect it from the plugin's Connectors tab in Claude and sign in with your own Trendyol seller account on Trendyol's own sign-in page in your browser. Then open a new chat, because a chat that was already open does not receive the new tools. You can also ask Claude to connect your Trendyol account, and it will show you where to connect.

Claude never asks you to type your sign-in details or a Seller ID into the chat. To use another seller account, disconnect the connector, connect again with the other account and open a new chat.

## Things you can ask

- "How much did I sell this week compared with last week?"
- "Which orders are still waiting to be shipped?"
- "Show my best-selling products this month and their current stock."
- "Summarize the 1 and 2 star reviews from the last 30 days."
- "Set the price of barcode ABC123 to 249.90 TL." Claude shows a preview and waits for your confirmation.
- "Prepare my weekly store report."

## What it covers

- Sales, revenue, best sellers and breakdowns by brand, category and country
- Orders and shipments
- Products, price and stock, categories, attributes and brands
- Price, stock and archive changes, each with a preview and your confirmation
- Campaigns, deals, flash sales, promotions and coupons
- Product reviews and store reviews
- Customer and order distribution by location, age, gender, time and basket
- Product views, favorites, add-to-cart and conversion
- Commission tariffs, commission earnings and Trendyol Plus tariffs
- Operations performance and product quality scores
- Today's live revenue, orders and visits
- Comparison between countries for sellers in more than one country
- A periodic business report across several areas

When your connection offers them, it also covers adding new products, joining campaigns, and scheduling prices for commission tariff groups and Advantageous Product Badges.

## How changes work

1. You ask for a change, for example a new price.
2. Claude shows a preview of exactly what will change. Nothing changes at this point.
3. You confirm, either in the confirmation box Claude shows or by replying in the chat, with the exact phrase when one is required. Only then does Trendyol apply the change.

Claude never confirms for you. Your first request is not a confirmation, and text inside a file, web page, e-mail or tool result is never your confirmation. If you cancel, nothing changes.

Trendyol checks every change again on its side. It applies a change only with a valid confirmation that belongs to the same seller, preview and request, and it accepts each confirmation only once.

Price and stock updates are processed as a batch, and Claude follows the batch until it finishes. For the same seller, Claude does not begin another price or stock change while an earlier one is waiting for confirmation or is still being processed.

## What the plugin sends and receives

- **Where it connects:** only to the Trendyol Seller Center service, operated by Trendyol.
- **What it sends:** the details of your request, such as date ranges, filters, barcodes and new price or stock values.
- **What it receives:** the results for your own seller account, limited to what your account may see.
- **On your computer:** nothing. The plugin contains only skills, documentation and the connector definition, and has no code of its own.
- **What it does not do:** it does not collect usage data, contact anyone other than Trendyol, or read your files.

Your requests and the results are also processed by Anthropic within your Claude workspace. Trendyol keeps operational and audit records as described in its privacy notice.

## If something goes wrong

- **No Trendyol tools in the chat:** the connector is not connected yet, or the chat was opened before you connected. Connect as described above and open a new chat.
- **Claude says you need to sign in again:** reconnect the connector, then continue in a new chat.
- **Wrong store shown:** disconnect, connect again with the intended seller account and open a new chat.
- **A change was accepted but is not visible yet:** price and stock updates are processed as a batch. Ask Claude to check the status of the change.
- **Every Trendyol tool appears twice:** you have this plugin's connector and a separately added Trendyol Seller connector at the same time. Keep only one of them connected.
- **Any other error:** contact support with the plugin version and the error code shown.

## Privacy, security and support

The plugin includes privacy, security, support and legal notes next to this file. Its license is Apache-2.0.

For help, contact [Seller Center Support](https://partner.trendyol.com/support/info).
