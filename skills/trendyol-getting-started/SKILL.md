---
name: trendyol-getting-started
description: Connect a Trendyol seller account to Claude, verify the connection and give a short tour of what is possible. Use for requests to connect, set up, sign in, reconnect after a dropped connection, switch accounts or learn what the assistant can do, and whenever the Trendyol tools are not visible.
---

# Trendyol Seller Center — Getting started

This skill connects the seller for the first time, verifies the connection and leads to the first task. Detailed authentication rules are in [seller-auth.md](../trendyol-seller-plugin/references/seller-auth.md). Never ask for or repeat a password, token, authorization code or Seller ID in chat, under any circumstances. Do not repeat the store's e-mail address or phone number either.

## 1. Detect the connection state

Search for the Trendyol Seller tools (for example `getSessionInfo`, `getServerCapabilities`, `getStorefronts`) with the host's tool search. This connection uses strict OAuth: no Seller tool loads before the seller connects. Missing tools usually mean that the connector is not connected yet. Do not interpret it as a server error or an incompatibility.

## 2. If the tools are missing, give the connection steps

Give only the step for the surface the seller uses:

- **Claude Desktop / claude.ai:** Settings → Plugins (Customize → Plugins) → Trendyol Seller Center (the plugin's display name) → **Connectors** tab → `trendyol-seller` → **Connect**. The seller signs in with their own account on the Trendyol sign-in page that opens in the browser, then starts a **new chat**. Connecting does not add tools to an open chat.
- **Team/Enterprise:** an Owner must first add the connector to the organization. If it is not listed, the seller should contact their administrator.
- **Claude Code:** `/mcp` → `trendyol-seller` → **Authenticate**.

Keep a short summary of the seller's original request and suggest repeating it in the new chat. Do not claim that the sign-in page opened or that the connection succeeded without evidence. If the connection attempt reports a registration, discovery or server error, relay that error. Do not ask the seller to sign in again and again.

## 3. Verify the connection

When the tools are loaded:

1. Call `getServerCapabilities` first. In Claude Code and Cowork the local guard requires this fresh result before any other Seller tool. Check [compatibility.md](../trendyol-seller-plugin/references/compatibility.md). Account actions require the live `seller.mutation` capability, readiness, access, and one internally consistent `mutation.actions[]` descriptor whose exact public tool is discovered.
2. Call `getSessionInfo`. It reports the authentication state only and carries no store name. The store name cannot be verified through this connection: say so if the seller asks which store is connected, and do not infer the name from reports, product brands or successful authentication. A store metrics report is not a profile lookup. This limitation does not block otherwise authorized read-only work. Do not show the numeric Seller ID or the store's own e-mail address or phone number; show the store's own tax number only when the seller explicitly asks for it. `verified: false` with credentials present means that permissions are checked on every data call; it does not mean that sign-in failed.
3. Do not run a broad report or prepare a change preview just to verify the setup.

## 4. Marketplace scope

Call `getStorefronts` once per session to see which storefronts the connection serves. Always pass a returned `storefrontCode` (`defaultStorefrontCode` unless the seller picked another) wherever the live schema accepts it; never ask for a storefront code or ID, and never add other storefront fields. With one storefront, use it without asking; with several, ask by market name only, never by code. Follow [storefronts.md](../trendyol-seller-plugin/references/storefronts.md).

## 5. Short tour

After the connection is verified, give a tour of at most 8 lines in the seller's language. Suggest only domains that actually exist in the live catalog. Example requests:

- "Top 10 best-selling products of the last 7 days" → sales analysis
- "Orders created today that are not packed yet" → orders and shipping
- "My products awaiting approval" → product catalog
- "Set the price of this barcode to 249.90 TL" → price/stock update (preview + separate confirmation)
- "Performance of my active campaigns" → campaigns and promotions
- "1–2 star product reviews from the last 30 days" → reviews
- "Today's live revenue" → live performance
- "Prepare a weekly business report" → weekly report

Then resume any pending request where it left off.

## Switching accounts and reconnecting

- **Expired session** (`SELLER_AUTH_EXPIRED`, `reauthenticationRequired: true`): reconnect from the same Connectors tab, then open a new chat.
- **Another seller account:** first disconnect the connector. Then connect again with the intended account and start a new chat. Check `getSessionInfo`; the store name cannot be verified through this connection, so do not confirm the switch by name. If an account mismatch is reported, make no data calls until it is resolved.

## Don't

- Do not substitute web search, third-party articles or seller-panel menu instructions for account data.
- Do not invent connection addresses, authorization links or Connect buttons.
- Do not use another connector or tool for this.
