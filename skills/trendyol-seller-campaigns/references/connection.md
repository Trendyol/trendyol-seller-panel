# Connection and capability helpers

“I can see the campaigns. Can I also submit products through this connection?” Inspect the authenticated Seller federation connection used for the request. Both SDK helpers are informational reads with no campaign business arguments; their presence alone does not identify the campaign provider.

- `getServerCapabilities` reports the current tool surface, domains, contracts and mutation readiness. To offer a write, check `mutation.protocol`, `enabled`, `executionReady`, `access.hasMutationTools` and the matching public action descriptor against the actual discovered tool, as required by the mutation guard. A readable campaign list is not proof of write permission.
- `getSessionInfo` reports session information such as `authenticated`, `credentialsPresent` and `verified`; it does not return the credential value or a store name. Do not expose seller identifiers. This helper does not establish campaign eligibility or grant permission.

Use host-managed OAuth. If an action is unavailable, report the missing capability; do not switch to a same-named helper or action from another connection. For sign-in or reconnection use `trendyol-getting-started`.
