# Implementation

## 1. Create the app

```bash
cp -R template/ ../my-landing
cd ../my-landing
npm install
cp .env.example .env.local
```

Set `NEXT_PUBLIC_SITE_URL` to the real https origin before production. The starter defaults to `http://localhost:3000` when that variable is empty so the example can build.

## 2. Required inputs

| Variable | If empty |
| --- | --- |
| `NEXT_PUBLIC_SITE_ID` | Event ids use `unset-site` |
| `NEXT_PUBLIC_LEGAL_ENTITY_NAME` | Privacy page shows the missing input |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Privacy page shows the missing input |
| `NEXT_PUBLIC_DEFAULT_REGION` | `unknown`, which uses opt-in copy |
| `NEXT_PUBLIC_OSANO_CUSTOMER_ID` and `NEXT_PUBLIC_OSANO_CONFIG_ID` | Built-in banner only |
| `NEXT_PUBLIC_META_PIXEL_ID` | Meta pixel and CAPI handoff stay off |
| `META_CAPI_ACCESS_TOKEN` | Route returns `skipped` |
| `NEXT_PUBLIC_GA4_MEASUREMENT_ID` | No direct gtag |
| `NEXT_PUBLIC_GTM_CONTAINER_ID` | No GTM. If set, direct GA4 is not loaded |
| `NEXT_PUBLIC_TIKTOK_PIXEL_ID` | TikTok stays off |
| `NEXT_PUBLIC_CHECKOUT_OWNER` | `shopify`, Purchase suppressed |
| `NEXT_PUBLIC_SHOPIFY_CHECKOUT_URL` | Footer explains the link is unavailable |
| `NEXT_PUBLIC_FORM_ENDPOINT` | Lead form validates and discards the email |

Malformed ids fail env parsing. Do not replace the regex with a looser one to force a tag to load.

## 3. Wire events to real actions

| Event | When to send |
| --- | --- |
| PageView | After consent, once per path per load |
| ViewContent | A specific product or offer is shown |
| Lead | The configured form endpoint accepted the post |
| AddToCart | A line item was added in this app |
| InitiateCheckout | The person is leaving for checkout |
| Purchase | Only when `NEXT_PUBLIC_CHECKOUT_OWNER=app` |

Call `planDispatch` or `useConsent().track`. Do not call `fbq` from a page component.

## 4. Security headers and CSP

`next.config.ts` applies `securityHeaders()`. CSP is `Content-Security-Policy-Report-Only` until `CSP_ENFORCE=true`.

Before enforcement:

- Replace `'unsafe-inline'` in `src/lib/security/csp.ts` with per-request nonces.
- Add only the CMP and tag hosts a human approved.
- Add `upgrade-insecure-requests` and HSTS only on the https production origin. HSTS is already limited to `https://` site URLs.
- Keep `frame-ancestors 'none'` unless a named partner must embed the page.

## 5. Shopify handoff

When checkout is hosted by Shopify:

- Leave `NEXT_PUBLIC_CHECKOUT_OWNER=shopify`.
- Put the store's https checkout URL in `NEXT_PUBLIC_SHOPIFY_CHECKOUT_URL`.
- This app may send InitiateCheckout on the click that leaves the site.
- Configure Purchase inside Shopify (pixel or Customer Events). Do not also send Purchase here.
- Pass the landing-page `event_id` only for events this app sends. Shopify's Purchase uses Shopify's own id.

## 6. Prove it

```bash
npm run lint && npm run typecheck && npm run test && npm run build
node scripts/validate-implementation.mjs .
```

Run the validator from this skill repo against the consuming app by passing that app's directory.
