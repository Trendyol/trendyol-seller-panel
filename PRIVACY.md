# Privacy

Trendyol Seller Center uses remote Seller MCP services. For Trendyol Türkiye, DSM Grup Danışmanlık İletişim ve Satış Ticaret A.Ş. is the data controller for the processing described in its seller notice. Section 2.10 of the notice, updated on 18 November 2026, covers AI-enabled interfaces and integration tools including MCP. [Trendyol Türkiye Seller Privacy Notice](https://akademi.trendyol.com/satici-bilgi-merkezi/detay/aydinlatma-metni)

Other storefronts publish their own notices.

- [Trendyol Privacy Policy EU](https://tymp.mncdn.com/prod/onboarding/digital-documents/EU_Local_Sellers_Privacy_Notice.pdf)
- [Trendyol Privacy Policy Gulf](https://academy.trendyol.com/seller-information-center/sa/content/trendyol-privacy-policy-gulf?lang=en)

## Data categories

Depending on the request and the connected account's permissions, Trendyol processes the instructions and parameters sent through Seller MCP, the authenticated seller account identifier, storefront data, and relevant business data such as products, stock, prices, sales, orders, shipments, campaigns, reviews and operational metrics. The integration notice also covers access and connection records, tool and action usage records, application and interface information, IP addresses and network-level technical records.

OAuth access tokens and related sign-in data are authentication secrets. The plugin does not place them in model-visible tool arguments or results and does not store them in the plugin package. Claude manages the connector's OAuth sign-in and sends the access token to the Seller federation only in the authorization header.

## Purposes

Trendyol uses this data to authenticate and authorize the connected seller, carry out requested workflows and confirmed actions, secure the service, diagnose technical issues, and monitor and improve service performance. The Türkiye notice identifies necessity for entering into or performing the contract and necessity for Trendyol's legitimate interests as the legal bases described in the integration section.

The Trendyol seller ID is used to identify the active Seller account and enforce account-scoped authorization. It is not an OAuth authentication secret and must not be used to access another Seller account.

## Recipients and processing locations

Trendyol-operated services process tool calls and return results to the connected host. The seller notice describes sharing the data necessary to provide the service and carry out authorized actions with the software, integration and AI providers involved, within the permissions granted by the seller. Tool inputs and results may be processed by Anthropic through the connected Claude host under the applicable host and workspace terms and controls. Section 3 of the Türkiye notice describes domestic and international transfers. The plugin must not forward raw Seller responses or authentication secrets to unrelated tools or providers.

## Retention

The plugin package does not independently persist raw Seller responses or OAuth tokens. The Türkiye notice describes retaining usage and action records and technical logs to the extent needed for service analysis, security, dispute resolution and legal obligations. It also describes retention under applicable company policies and deletion, destruction or anonymization when the grounds for retention end. The host may retain conversations and tool results under its own terms and controls. Existing records follow the applicable retention rules after the OAuth connection ends.

## User controls

Use of the integration is optional. Users can disconnect through the host and manage or revoke permissions where those controls are available. The notice explains how Trendyol makes an updated notice available and notifies sellers when required after material changes to the integration's personal data processing.

For personal data processed by Trendyol in Türkiye, the notice explains how to exercise rights under KVKK, including access, correction and deletion where applicable. It lists written applications in person, registered electronic mail with a secure electronic or mobile signature to `dsm@hs02.kep.tr`, and email to `satici.kvkk@trendyol.com` from an address already on file with Trendyol. Use the host's conversation and workspace controls for host-side data. [Trendyol Türkiye Seller Privacy Notice](https://akademi.trendyol.com/satici-bilgi-merkezi/detay/aydinlatma-metni)

## Data minimization and restricted data

Shipment output uses a server-side field allowlist at every detail level, including `full`. Buyer names, delivery and invoice addresses, contact details, and tax and identity numbers are excluded. In other workflows, disclose personal information only when the live tool returns a permitted field, the seller explicitly asks for it, and the task requires it. Government identity numbers, customer tax identifiers, precise coordinates, payment-card data, passwords, API keys, MFA or OTP codes, and other authentication secrets must stay out of chat inputs and results. Show the store's own tax number only on explicit request if a supported tool returns it.

When results must be compared elsewhere, use only non-identifying derived facts required for the comparison.
