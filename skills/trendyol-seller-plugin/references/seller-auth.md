# Seller authentication (Claude)

Claude manages OAuth for the remote `trendyol-seller` connector and attaches the bearer token to every MCP request. The plugin contains no credentials. Seller identity comes from the trusted Seller gateway; permissions are enforced again on each backend data request. Do not interpret tokens locally.

## Strict connection

The `/claude/mcp` endpoint challenges every tokenless request. Before the seller connects, Claude loads no Seller tools at all, so there is no in-chat helper call that can start sign-in. Missing Trendyol tools therefore usually mean the connector has not been connected in this account, or the chat was opened before connecting.

Give only the path for the seller's surface:

- Claude Desktop and claude.ai: Settings → Plugins (Customize → Plugins) → Trendyol Seller Center → Connectors → `trendyol-seller` → Connect. Complete the Trendyol sign-in in the browser, then start a new chat with the pending request.
- Team and Enterprise: an Owner first adds the connector for the organization; members then connect their own account.
- Claude Code: `/mcp` → `trendyol-seller` → Authenticate.

Do not invent other menu paths, links or Connect buttons. Do not claim that a page opened or authentication succeeded without evidence. Never request a password, token, authorization code or Seller ID in chat. If the connection attempt reports a server, discovery or registration error, report that actual blocker instead of repeatedly asking the seller to sign in or reinstall.

## After connecting

In the new chat, find the Seller tools through Claude's tool search. Call `getServerCapabilities` first and check [compatibility.md](compatibility.md), then call `getSessionInfo`. Claude Code and Cowork require that successful capability result before the local guard permits another Seller tool; rediscover it if the guard reports that the snapshot expired. `verified: false` with credentials present means permissions are checked per data call, not that login failed. `getSessionInfo` does not return a store name, and the store name cannot be verified through this connection: say so if the seller asks which store is connected, and do not infer the name from reports, product brands or successful authentication. A store metrics report is not a profile lookup. This limitation does not block otherwise authorized read-only work. Do not echo a numeric Seller ID. Verify access with the narrowest safe read-only lookup, not a broad report or a mutation preview. A successful data response establishes access for that request.

When a requested read-only tool is available, call it directly after the capability step required by the local Claude Code/Cowork guard; Desktop and claude.ai do not run that local hook. Account actions still require a live compatible action descriptor and exact public tool. The gateway privately prepares the preview and uses MCP elicitation when the host supports it; otherwise it returns `CONFIRMATION_REQUIRED`. Show only its `confirmationPrompt` and bounded `preview`, never its opaque `requestState`, then require the guarded same-tool chat continuation after a new response that matches the declared confirmation mode. Connecting an account is not permission to execute a mutation.

## Expiry, reconnection and switching sellers

- `SELLER_AUTH_MISSING`, `SELLER_AUTH_INVALID`, `SELLER_AUTH_EXPIRED` or `reauthenticationRequired: true`: reconnect from the same Connectors entry (Claude Code: `/mcp`), then continue in a new chat. Keep the pending request.
- To switch sellers, disconnect the connector, connect again as the intended account and start a new chat. Check `getSessionInfo`; it does not return a store name, so do not confirm the switch by store name. A reported account mismatch must be resolved before any data call.

Do not substitute web search, third-party articles or seller-panel navigation for missing account data. State that the data has not been retrieved; do not imply that the account has no records.

OAuth is required. Token lifetime, consent, refresh and revocation behavior belong to the authorization server; do not promise behavior that the live service has not advertised.
