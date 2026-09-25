# QA checklist

Run this before the release gate. Record the command output in the PR.

## Automated

```bash
npm run lint
npm run typecheck
npm run test
npm run build
npm run validate
```

Each command exits 0. The validator line `Result:` shows `0 failed`.

## Browser

Use a narrow viewport (390px) and a desktop width.

- [ ] Skip link moves focus to `#main`
- [ ] Header, lead form, privacy, and cookie links go to real routes
- [ ] Checkout link is absent until an https checkout URL is set
- [ ] Reject non-essential dismisses the banner and does not add vendor scripts
- [ ] Accept all, with a test pixel id in local env, loads tags only after the click
- [ ] Lead submit with no form endpoint shows that the address was not stored
- [ ] Lead submit does not include the email in the dataLayer payload
- [ ] Purchase is not pushed when checkout owner is `shopify`
- [ ] Keyboard can reach every control and focus is visible
- [ ] Banner text matches the configured region

## Content

- [ ] No unapproved claim, logo, or customer name
- [ ] No real pixel id, token, or production domain in git
- [ ] Privacy entity and contact match the account that will operate the site
