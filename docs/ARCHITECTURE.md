# Architecture

```text
browser
  ConsentProvider          consent record, GPC, UTM after consent
  MarketingScripts         vendor tags, only after consent and an id
  planDispatch             event id + vendor list
        |
        |  POST /api/marketing/events   (meta_capi only)
        v
server route
  schema + Purchase gate + optional Meta CAPI forward
```

## Modules

| Module | Role |
| --- | --- |
| `src/lib/consent/types.ts` | `ConsentState` and `CmpAdapter` |
| `src/lib/consent/state.ts` | Denied defaults, GPC normalization |
| `src/lib/consent/osano.ts` | Osano category map and script URL |
| `src/lib/marketing/events.ts` | Canonical names |
| `src/lib/marketing/event-id.ts` | SHA-256 id from site, name, idempotency key |
| `src/lib/marketing/gate.ts` | Consent gate and vendor selection |
| `src/lib/marketing/payloads.ts` | dataLayer, Meta browser args, CAPI body |
| `src/lib/commerce/shopify.ts` | Checkout URL and Purchase block |
| `src/lib/env/public.ts` | Public env schema |
| `src/lib/env/server.ts` | CAPI token, never imported by client code |
| `src/lib/security/headers.ts` | Security headers and report-only CSP |

## Trust boundaries

- Public env may identify a vendor. It must not hold an access token.
- The CAPI route forwards only a schema-valid event. It skips the network call when the token or pixel id is missing.
- Client `consentGranted` is an attestation. Pair it with the CMP in production; the route still refuses Shopify Purchase and malformed events.
- Shopify, when it owns checkout, is the only Purchase sender.

## Rendering

App Router server components render the page, privacy, cookies, robots, and sitemap. Interactive consent and the lead form are client components. The example uses a system font stack so the build does not download a webfont.
