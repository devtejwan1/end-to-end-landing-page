# Compliance

This starter is an engineering gate. It is not a filed privacy policy or a certified CMP. Counsel reviews the privacy page before a regulated launch.

## Consent categories

| Category | Default | Region note |
| --- | --- | --- |
| Necessary | On | Consent record only |
| Preferences | Off | Osano `PERSONALIZATION` maps here |
| Analytics | Off | Opt-in for `eea`, `uk`, and `unknown` |
| Marketing | Off | Also requires sale/share allowed |
| Sale or share | Off | GPC forces this off everywhere |

`us` still defaults to off. A US opt-out program can be represented by the do-not-sell control; do not preload marketing tags while the default is off.

## CMP adapter

```ts
interface CmpAdapter {
  name: string;
  read(): ConsentState | null;
  subscribe(listener: (state: ConsentState) => void): () => void;
  openPreferences?(): void;
}
```

`read()` returns null until the CMP has a decision. Null is not consent. `normalizeConsent` runs on every snapshot so GPC wins over a stale accept.

The built-in banner stores `e2e_lp_consent_v1` after Reject, Save, or Accept. Use it in development. For production in EEA, UK, or US state privacy regimes, set Osano ids and treat Osano as the source of truth.

## Osano

Example file: `template/config/osano.example.json`.

1. Create a site config in Osano. Copy the customer id and config id into env. Do not commit them if the repo is public.
2. Publish the script `https://cmp.osano.com/<customerId>/<configId>/osano.js` as the first tag. The provider injects it only when both ids match the safe pattern.
3. Map categories:

| Osano | ConsentState |
| --- | --- |
| ESSENTIAL | `necessary` |
| ANALYTICS ACCEPT | `analytics` |
| MARKETING ACCEPT | `marketing` |
| PERSONALIZATION ACCEPT | `preferences` |
| OPT_OUT ACCEPT | `saleOfData` false |

4. Enable Global Privacy Control in the Osano account. Keep the in-app GPC check as well.
5. Block vendor tags inside Osano and in `MarketingScripts`. One layer is not enough if a developer adds a script tag later.

`createOsanoAdapter` listens for `osano-cm-consent-saved`. Wire that listener if you replace the built-in banner entirely.

## Global Privacy Control

`navigator.globalPrivacyControl === true` sets `gpc` and clears `saleOfData` and `marketing`. A stored "accept all" cannot revive marketing while the signal is present.

## Data minimization

- The lead form does not put email on the marketing event.
- Without `NEXT_PUBLIC_FORM_ENDPOINT`, the address is cleared and not stored.
- CAPI user data is limited to `fbp`, `fbc`, user agent, and the forwarding IP.
- Do not add name, phone, or address fields to the canonical schema.

## Privacy and cookie pages

`src/app/privacy/page.tsx` and `src/app/cookies/page.tsx` ship with the starter. Replace the missing-input sentences with the legal entity and contact email. List every cookie the approved vendors actually set.

## Audit checklist

- [ ] First document request contains no pixel, gtag, GTM, TikTok, or Osano call when ids are empty
- [ ] With ids set, those calls appear only after accept
- [ ] Reject leaves `analytics`, `marketing`, and `saleOfData` false
- [ ] GPC keeps marketing off after a previous accept
- [ ] Privacy page names the entity and a contact method
- [ ] Cookie page matches the tags that can load
- [ ] Purchase is absent in the network log when Shopify owns checkout
- [ ] `npm run validate` reports 0 failed
- [ ] A human outside the implementing pair reviewed the event map
