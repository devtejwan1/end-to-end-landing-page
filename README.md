# end-to-end-landing-page

A GitHub-installable Hermes and OpenClaw skill plus a mobile-first Next.js starter for consent-first landing pages and headless ecommerce handoffs.

The starter compiles with no vendor credentials. Site URL, legal entity, pixel ids, Osano ids, the form endpoint, and the Shopify checkout URL are required inputs. Empty means that integration stays off.

## Install for Hermes

From a GitHub clone URL or a local checkout:

```bash
hermes skills install https://github.com/<org>/end-to-end-landing-page.git
```

Or copy the repository into the Hermes skills directory:

```bash
git clone https://github.com/<org>/end-to-end-landing-page.git ~/.hermes/skills/end-to-end-landing-page
```

`SKILL.md` at the repository root is the skill entry. See `docs/HERMES-INSTALL.md`.

## Install for OpenClaw

```bash
git clone https://github.com/<org>/end-to-end-landing-page.git ~/.openclaw/skills/end-to-end-landing-page
```

## Use the starter

```bash
npm install
cp template/.env.example template/.env.local
npm run dev -w end-to-end-landing-page-template
```

`npm run dev` serves the example page, `/privacy`, and `/cookies`. Marketing tags do not load until a person accepts them and the matching id is set.

## Checks

```bash
npm run lint
npm run typecheck
npm run test
npm run build
npm run validate
```

`npm run validate` scans `template/` for the required hooks. Point it at another app with:

```bash
node scripts/validate-implementation.mjs /path/to/app
```

## Layout

| Path | Purpose |
| --- | --- |
| `SKILL.md` | Triggers, workflow, approval gates, checklist |
| `template/` | Next.js App Router starter |
| `docs/` | Implementation, marketing, compliance, QA, architecture |
| `scripts/validate-implementation.mjs` | Pass/fail scan of a consuming project |

Operators: Kirtan and the tech lead. The package itself stays tenant-neutral.
