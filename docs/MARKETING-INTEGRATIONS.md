# Marketing integrations

Tags load from `MarketingScripts` after consent. No id means no request to that vendor.

## Canonical events

`PageView`, `ViewContent`, `Lead`, `AddToCart`, `InitiateCheckout`, `Purchase`.

The zod schema in `template/src/lib/marketing/schema.ts` rejects unknown names and raw `email`, `phone`, `name`, `address`, and `ip` fields. Hashing for advanced matching is out of scope until a human approves the field list and the hash happens on the server.

## event_id

`createEventId({ siteId, name, idempotencyKey })` returns a SHA-256 hex string.

| Event | Idempotency key |
| --- | --- |
| PageView | `page:` plus pathname |
| Lead | One id per accepted submission |
| Purchase | Order or transaction id, and only if this app owns checkout |

Meta browser `eventID` and CAPI `event_id` are the same string. A second in-page dispatch of the same id is dropped by `createDeduper`. Meta still dedupes a browser event against the server event when both arrive.

## UTM, fbp, fbc

- UTM parameters are read from the query string at event time.
- After marketing consent, the merged attribution is stored in `sessionStorage` under `e2e_lp_attr_v1`.
- `_fbp` and `_fbc` are read from cookies. `fbclid` becomes an `fbc` value only after marketing consent.
- Nothing in this flow writes those cookies before consent.

## Vendors

| Vendor | Consent | Notes |
| --- | --- | --- |
| dataLayer | Analytics or marketing | Generic handoff. Payload is the canonical name plus `event_id`. |
| GTM | Analytics | Loaded when `NEXT_PUBLIC_GTM_CONTAINER_ID` is set. GA4 pageviews belong inside that container. |
| GA4 | Analytics | Loaded only when GTM is unset, with `send_page_view: false`. The app sends PageView through the shared plan. |
| Meta pixel | Marketing, sale/share allowed, GPC clear | `fbq('init', pixelId)` then `track` with `eventID`. |
| Meta CAPI | Same, plus server token | `POST /api/marketing/events`. Without the token the JSON status is `skipped`. |
| TikTok | Same as Meta pixel | `ttq.track` includes `event_id`. |

Do not load GA4 gtag and a GTM container that also fires GA4 pageviews. `selectVendors` already omits `ga4` when a GTM id exists.

## Shopify Purchase

`purchaseBlockReason('shopify')` fails the gate in the browser plan and in the CAPI route. A second Purchase from the theme, the web pixel, and this app will over-count. Pick one owner and record it in `NEXT_PUBLIC_CHECKOUT_OWNER`.

## CAPI request

When both the pixel id and `META_CAPI_ACCESS_TOKEN` are present, the route posts to `graph.facebook.com` with `action_source: website`, the shared `event_id`, `fbp`, `fbc`, the user agent, and the first `x-forwarded-for` hop. The token is not returned to the browser and is not logged by this starter.
