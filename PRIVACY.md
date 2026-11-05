# Privacy

Seller MCP requests and responses are remote Trendyol service traffic; they are not processed only on the user's local machine. This package must be distributed with, and operated consistently with, Trendyol's published privacy notice.

Published notices:

- [Trendyol Privacy Policy EU](https://tymp.mncdn.com/prod/onboarding/digital-documents/EU_Local_Sellers_Privacy_Notice.pdf)
- [Trendyol Privacy Policy Gulf](https://academy.trendyol.com/seller-information-center/sa/content/trendyol-privacy-policy-gulf?lang=en)
- [Trendyol Privacy Policy Türkiye](https://akademi.trendyol.com/satici-bilgi-merkezi/detay/aydinlatma-metni)

## Data categories

Depending on the user's request, the service processes the authenticated seller account identifier; storefront and business profile data; product, inventory and pricing data; sales, order and shipment data; campaign, coupon, review, commission and operational metrics; action-preview inputs and results; and technical metadata needed for security, reliability and audit. Customer data is limited to fields that are necessary for the requested seller workflow.

OAuth access tokens and related credentials are authentication secrets. The plugin does not place them in model-visible tool arguments or results and does not store them in the plugin package. Claude manages the connector's OAuth credentials and sends the access token to the Seller federation only in the authorization header.

## Purposes

Data is used to authenticate and authorize the connected seller, route account-scoped operations, answer the user's requested analysis, prepare and execute explicitly confirmed seller actions, prevent abuse, secure and operate the service, troubleshoot failures, maintain auditability, and comply with applicable law.

The Trendyol seller ID is used to identify the active Seller account and enforce account-scoped authorization. It is not an OAuth credential and must not be used to access another Seller account.

## Recipients and processing locations

Seller requests are processed by Trendyol-operated services and authorized Trendyol personnel or service providers where required to operate, secure and support the service. Tool inputs and results may be processed by Anthropic and the user's active Claude workspace to fulfill the user's request, subject to the workspace's agreement and controls. The plugin must not forward raw Seller responses or credentials to an unrelated MCP or third party.

## Retention

The plugin package does not independently persist remote Seller responses, seller identifiers or OAuth tokens. Trendyol-operated services may retain operational, security, action-confirmation and audit records for the periods described in Trendyol's published privacy notice and applicable legal retention schedules. The active host may retain conversations and tool results under the user's workspace agreement, settings and retention controls. Disconnecting the OAuth connection does not itself delete server-side records.

## User controls

Users can disconnect or replace the OAuth connection through the host, stop using the plugin, and use the host's conversation and workspace controls. Privacy-rights requests concerning Trendyol processing must use the contact and rights mechanisms in Trendyol's published privacy notice. Host-side data requests must use the host's controls and policies.

## Data minimization and restricted data

Do not expose customer names, contact details or full addresses unless explicitly requested and necessary. Government identity numbers, tax identifiers, precise coordinates, payment-card data, passwords, API keys, MFA or OTP codes, and other credentials must not be collected or included in results, even when requested. Shipment output enforces a recursive server-side field allowlist at every detail level, including `full`.

When results must be compared elsewhere, use only non-identifying derived facts required for the comparison.
