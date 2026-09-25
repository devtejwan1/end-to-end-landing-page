---
name: end-to-end-landing-page
description: >
  Build, review, and ship consent-first marketing landing pages and headless
  ecommerce handoffs on Next.js. Use this skill whenever someone asks for a
  landing page, campaign page, Next.js marketing site, Shopify headless page,
  Meta Pixel, Conversions API, GA4, GTM, TikTok pixel, consent banner, Osano,
  CMP, privacy page, cookie page, or purchase-event deduplication, even if
  they do not say "skill".
version: 1.0.0
author: TEJENT
license: MIT
platforms: [linux, macos, windows]
metadata:
  hermes:
    tags: [landing-page, nextjs, consent, marketing, ecommerce, shopify, privacy]
    related_skills: []
  openclaw:
    tags: [landing-page, consent, ecommerce]
---

# End-to-end landing page

Ship one landing page or headless storefront page from the `template/` starter. Account ids, domains, legal entity, and checkout URLs are required inputs. Leave them blank until a human supplies them. Do not invent claims, pixels, or destinations.

Read `docs/IMPLEMENTATION.md` before editing a consuming project. Use the other docs for the layer you are touching.

## Triggers

Load this skill when the task mentions any of:

- landing page, campaign page, splash page, lead page
- Next.js marketing site or headless ecommerce page
- Meta Pixel, Conversions API, CAPI, `event_id`
- GA4, GTM, TikTok pixel, `dataLayer`
- consent, CMP, Osano, cookie banner, privacy page
- Shopify checkout, Purchase deduplication

## Required inputs

Collect these before wiring vendors. Missing values stay unset.

| Input | Used for |
| --- | --- |
| Site URL, site name, site id | Canonical URL, titles, event id namespace |
| Legal entity and contact email | Privacy page |
| Region (`eea`, `uk`, `us`, `unknown`) | Consent copy and defaults |
| Osano customer id and config id | Production CMP |
| Meta pixel id and CAPI token | Browser pixel and server handoff |
| GA4 id or GTM id, not both as pageview senders | Analytics |
| TikTok pixel id | TikTok |
| Checkout owner (`shopify` or `app`) and https checkout URL | Commerce |
| https form endpoint | Lead delivery |

## Workflow

1. Copy `template/` into the consuming app, or work inside it.
2. Fill `.env` from `.env.example`. Validate with the existing zod schemas. Do not weaken them to accept placeholders.
3. Replace starter copy only with approved text. Keep privacy and cookie pages truthful.
4. Confirm checkout owner. `shopify` is the default and must keep Purchase suppressed in this app.
5. Map each canonical event to a real user action. Do not fire events that have no matching UI.
6. Load the CMP before other tags. The built-in banner is a development gate, not a production CMP for regulated regions.
7. Run the completion commands below. Fix failures before asking for approval.

## Approval gates

Stop and get a human yes at each gate. Do not skip ahead.

1. **Inputs.** The table above is filled or explicitly deferred. Deferred vendors stay unloaded.
2. **Claims.** A human approved the visible copy. No invented proof, awards, or customer names.
3. **Consent.** Tags are absent on first paint. Reject is as available as accept. GPC forces do-not-sell.
4. **Event map.** Each of PageView, ViewContent, Lead, AddToCart, InitiateCheckout, and Purchase is either wired to a real action or marked unused.
5. **Purchase owner.** If Shopify owns checkout, this app sends no Purchase. Browser and server share one `event_id` for every event that is sent.
6. **Release.** `npm run lint`, `typecheck`, `test`, `build`, and `node scripts/validate-implementation.mjs <project>` pass.

## Completion checklist

- [ ] Required inputs are documented in the project env, with blanks where unknown
- [ ] Privacy and cookie pages name the real entity or say the input is missing
- [ ] No `href="#"` and no vendor script in the root layout before consent
- [ ] `createEventId` feeds both the pixel `eventID` and the CAPI `event_id`
- [ ] UTM, `_fbp`, and `_fbc` are read after consent and not written before it
- [ ] GA4 is not loaded when GTM is the analytics container
- [ ] Shopify Purchase suppression has a passing test in the consuming app
- [ ] Validator prints `0 failed`
- [ ] Mobile layout, keyboard focus, and the reject path were exercised in a browser

## Failure rules

- No credentials in the repo: report the missing env name and stop.
- Validator failure: quote the failing check id and apply its hint.
- A human rejects a claim or a vendor: remove that vendor's id and leave the gate denied.
