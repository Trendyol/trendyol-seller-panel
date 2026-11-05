# Storefronts and marketplace scope

The federation serves a configured list of Trendyol storefronts (marketplace countries). The list can change without a skill update, so read it live instead of assuming it.

- Call `getStorefronts` once per conversation before the first storefront-dependent read or action. It returns `storefronts[]` (each with `code`, `id`, `name`), `defaultStorefrontCode`, `selectionRequired`, `source` (`seller` when filtered to the storefronts this account can use, `server` when the full served list is returned unverified) and an optional `notice`.
- Always pass a returned `storefrontCode` wherever the live Seller read or action-specific public mutation `inputSchema` accepts it, even though the schema may mark the field optional: use the storefront the seller picked, otherwise `defaultStorefrontCode`. If a `CONFIRMATION_REQUIRED` result leads to the same public tool's chat-continuation call, resend the identical `storefrontCode`; never move a prepared preview to another storefront. Provider-private confirmation and submit inputs are gateway-owned and are never model inputs. One storefront returned: use it without asking and name it when reporting. Several returned: if the seller named a country or market (for example "Romanya"), map it to the matching `code`; otherwise ask which market, by country name. None returned: stop and tell the seller. If `notice` says the default storefront is not available to this account, use only a returned code.
- Never ask the seller for a storefront code or numeric ID, and never invent one.
- `storefrontCode` is the only storefront field in public schemas. Provider fields such as `storeFrontId`, `storeFrontCode` or `storefrontId` are hidden and filled by the gateway; do not add them, even if a cached schema still shows one.
- An unknown code is rejected; nothing falls back to the default storefront. A direct read, a compact-dispatched read, or an action-specific public mutation tool rejects it during schema validation. Re-read `getStorefronts` and use a returned code, or explain that the requested market is unavailable; do not retry blindly or switch markets silently.
- `getCountries` lists destination (micro-export) markets for cross-border reports such as `getSalesByCountry`. It does not list or select storefronts.
- A market that `getStorefronts` does not return is unavailable on this connection. Say so and name the available storefronts instead of simulating a cross-market result.

`getServerCapabilities.storefronts` mirrors the served list (`enabled`, `default`, `selection`, `listTool`). `selection: OPTIONAL_STOREFRONT_CODE` describes the schema only; it does not change the rule to pass a returned code on every call that accepts one.

Storefront is not seller identity. OAuth and the trusted gateway resolve the seller independently of the storefront.
