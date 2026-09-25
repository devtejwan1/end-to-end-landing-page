# Contributing

This package is tenant-neutral. Do not add client names, domains, pixel ids, access tokens, or performance claims.

## Checks

From the repository root, after `npm install`:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
npm run validate
```

## Changing the event model

1. Update `template/src/lib/marketing/events.ts` and the zod schema together.
2. Add a test for validation and for the consent gate.
3. Update `docs/MARKETING-INTEGRATIONS.md`.
4. Keep Purchase blocked when `checkoutOwner` is `shopify`.

## Changing consent

Defaults stay denied. Global Privacy Control must force `saleOfData` and `marketing` off even if a CMP snapshot says otherwise. Update `docs/COMPLIANCE.md` in the same change.

## Secrets

`.env.example` stays empty or uses `REQUIRED_*` labels. Real values belong in the host environment, never in git.
