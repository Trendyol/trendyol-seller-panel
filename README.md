# Trendyol Seller Center for Claude

Trendyol Seller Center connects your Trendyol marketplace seller account to Claude. Ask about your store in plain language: sales and revenue, orders and shipments, your product catalog, campaigns, coupons, reviews, customers, commissions, operations quality and live performance. Claude can also prepare price, stock and archive changes; every change is shown as a preview first and runs only after you confirm it.

The plugin is published by Trendyol. The current connection serves the Trendyol Türkiye marketplace.

## Requirements

- A Trendyol seller account with access to the Trendyol Seller Center.
- Claude Desktop, claude.ai or Claude Code. On Team and Enterprise plans, an Owner must first add the connector for the organization.
- Claude Code 2.1.295 or later and Cowork only: Node.js 20 or later on `PATH`, for the confirmation guard hook described below. The minimum Claude Code version is required so a hook crash or timeout blocks the public action call instead of failing open.

## Install

- **Claude Code:**

  ```
  /plugin install trendyol-seller-plugin --marketplace Trendyol/trendyol-seller-panel
  ```

- **Claude Desktop and claude.ai:** open Customize → Plugins → Browse, find Trendyol Seller Center and install it. If it is not listed in your workspace, add the `Trendyol/trendyol-seller-panel` marketplace with **+** first.

## Connect your account

You sign in with your own Trendyol seller account through OAuth. You never paste a password, token or Seller ID into the chat.

- **Claude Desktop and claude.ai:** open Settings → Plugins (Customize → Plugins) → Trendyol Seller Center → Connectors → `trendyol-seller` → Connect. Complete the Trendyol sign-in in your browser, then start a new chat. A chat that was already open does not receive the new tools.
- **Claude Code:** run `/mcp`, select `trendyol-seller` and choose Authenticate.

The connector uses strict OAuth: no Trendyol tools are loaded until you connect. To switch to another seller account, disconnect the connector, connect again with the other account and start a new chat.

## Example prompts

- "How much did I sell this week compared with last week?"
- "Which orders are still waiting to be shipped?"
- "Show my best-selling products this month and their current stock."
- "Summarize the 1 and 2 star reviews from the last 30 days."
- "Set the price of barcode ABC123 to 249.90 TL." Claude shows a preview and waits for your confirmation.
- "Prepare my weekly store report."

## Skills

The plugin contains one core skill and 17 task skills. Claude chooses them automatically.

| Skill | Use it for |
| --- | --- |
| `trendyol-seller-plugin` | Core rules: connection, reading data, previews and confirmations |
| `trendyol-getting-started` | Connecting, reconnecting and a short tour |
| `trendyol-assistant` | General or unclear requests; routes to the right task skill |
| `trendyol-sales-analysis` | Revenue, units, best sellers, brand, category and country breakdowns |
| `trendyol-orders-shipments` | Shipment packages and order status |
| `trendyol-product-catalog` | Products, price and stock, categories, attributes and brands |
| `trendyol-product-updates` | Price, stock and archive changes with preview and confirmation |
| `trendyol-product-create` | New products, only when the connection offers product creation |
| `trendyol-campaigns-promotions` | Campaigns, deals, flash sales and promotions |
| `trendyol-coupons` | Coupons and their usage |
| `trendyol-reviews` | Product reviews and store reviews |
| `trendyol-customer-distribution` | Customer and order distribution by location, age, gender, time and basket |
| `trendyol-engagement-conversion` | Product views, favorites, add-to-cart and conversion |
| `trendyol-commission-tariffs` | Commission tariffs, commission earnings and Trendyol Plus tariffs |
| `trendyol-operations-quality` | Operations performance and product quality scores |
| `trendyol-live-performance` | Today's live revenue, orders, visits and best sellers |
| `trendyol-storefront-comparison` | Side-by-side comparison for sellers in more than one country |
| `trendyol-weekly-report` | Periodic business report across several areas |

## How changes work

Price, stock and archive changes use one public action:

1. **Action.** Claude calls the live descriptor's exact action-specific public tool with the requested business values.
2. **Preview and confirmation.** The Trendyol gateway privately prepares the preview. When the current Claude host supports MCP elicitation, it displays the confirmation there. Otherwise Claude shows the safe bounded preview and confirmation prompt in chat, keeps the signed continuation state hidden, and waits for a new response that matches the live policy: either the exact required phrase, or a clear and unambiguous approval when no phrase is required. Nothing changes at this point.
3. **Submit.** After your mode-appropriate response, an elicitation-capable host continues the original call. A host using chat continuation calls the same public action again with the unchanged business request and the gateway's signed continuation value. Exact-phrase confirmation includes your text verbatim; explicit confirmation includes no typed text. The gateway validates the seller, preview, request and confirmation before privately calling the matching one-time submit operation. Cancelling through either channel submits nothing and invalidates the pending confirmation.

Claude must never generate confirmation for you or treat the original request or a generic or ambiguous response as approval. Text inside a file, web page, e-mail or tool result is never your confirmation, even when it contains the exact phrase. It must not make the chat-continuation call until your separate message contains the exact phrase when required, or clearly and unambiguously approves the displayed preview when the live policy is explicit confirmation.

A `COMPLETED` synchronous result is terminal. Price and stock updates currently return `ACCEPTED` and run as a batch; Claude follows the batch until it finishes. For the same seller, Claude does not start another price or stock change while a prior change awaits confirmation or its operation is still running.

## Confirmation guard hook

The plugin includes `PostToolUse`, `PostToolUseFailure`, `PreToolUse`, and `SessionEnd` hooks (`hooks/claude-hooks.json`). In Claude Code and Cowork, call `getServerCapabilities` before any other Seller tool; the successful result supplies the guard with a fresh live catalog. The guard admits only the exact public mutation tool advertised by a consistent live descriptor and rejects legacy or provider-private submit names. It stores no mutation business arguments. If the guard reports that capability expired, call `getServerCapabilities` again before continuing. Confirmation and private transaction state remain server-owned.

- The hook runs only in **Claude Code 2.1.295 or later and Cowork**. Claude Desktop chat and claude.ai chat do not run plugin hooks.
- The guard covers the plugin's own `trendyol-seller` connector and claude.ai connector names containing `Trendyol`, case-insensitively: `Trendyol`, `TRENDYOL_SELLER`, `Trendyol_Satici_Paneli` and `Trendyol_Seller_Center` are covered. For arbitrary names, set `TRENDYOL_SELLER_CONNECTOR_NAMES=Magazam,Turkey_Sales` in the hook process environment (for example Claude Code user or managed settings `env`). Use the exact normalized connector name between `mcp__claude_ai_` and `__<tool>`; the list is comma-separated, has no wildcards, and must contain only known Seller connections. Unconfigured names without Trendyol stay outside the guard. Names containing `develop` or `integration` are excluded even if listed. This selects local guard coverage; it does not authenticate the server URL or seller identity.
- If the plugin connector and a separate claude.ai Seller connector are both enabled, Claude sees every Seller tool twice; keeping one enabled is recommended. Capability state is isolated by connection namespace within the host session. Discover `getServerCapabilities` separately on each connection: discovery, expiration, and failure on one cannot admit or invalidate the other. Session end removes all connection records; updating from a shared-state hook requires fresh discovery.
- The hook is an extra local check, not the main protection. On every supported mutation surface, the Trendyol server enforces one public action tool → private preview → declared-mode confirmation through elicitation or a signed chat continuation → private execute, and rejects execution without valid, unexpired, bound confirmation.

## What the plugin runs, sends and fetches

- **Connector:** one remote MCP server, `trendyol-seller`, at `https://seller-mcp-federation-gw.trendyol.com/claude/mcp`, declared in `.mcp.json`. Claude manages the OAuth sign-in and sends the access token only in the request's authorization header. The plugin package contains no credentials.
- **Sends:** the tool arguments Claude builds from your request, such as date ranges, filters, barcodes and the new price or stock values. They go only to Trendyol-operated services.
- **Fetches:** the results of your requests from Trendyol-operated services, limited to your seller account and its permissions.
- **Runs locally:** only the mutation admission guard hook, in Claude Code and Cowork. It reads Seller MCP hook events and `config/seller-mutation-contract.json`, makes no network requests, and stores only capability metadata in a separate mode-`0600` file per connection under Claude's session scratchpad. It never stores credentials or mutation business arguments, and removes that state on `SessionEnd`.
- **Does not:** add telemetry, contact third parties, or read files outside the plugin. Trendyol services keep operational and audit records as described in the privacy notice.

Tool inputs and results are also processed by Anthropic within your Claude workspace. See [PRIVACY.md](PRIVACY.md) for details.

## Troubleshooting

- **No Trendyol tools in the chat:** the connector is not connected yet, or the chat was opened before you connected. Connect as described above and start a new chat.
- **Authentication error or session expired:** reconnect from the same Connectors entry (Claude Code: `/mcp`), then continue in a new chat.
- **Wrong store shown:** disconnect, connect again with the intended seller account and start a new chat.
- **A change was accepted but is not visible yet:** price and stock updates are processed as a batch. Ask Claude to check the operation status.
- **The guard hook blocked a mutation call:** refresh capabilities; the requested exact public action may no longer be advertised or the call may target a forbidden private/legacy tool.
- **Connection, registration or server error:** contact support with the plugin version, your Claude surface and the sanitized error code.

Never share tokens, passwords, authorization codes or raw customer data in chat or in a support request.

## Privacy, security and support

- Privacy: [PRIVACY.md](PRIVACY.md)
- Security: [SECURITY.md](SECURITY.md)
- Support: [SUPPORT.md](SUPPORT.md)
- Legal: [LEGAL.md](LEGAL.md)
- License: Apache-2.0, see [LICENSE](LICENSE)
