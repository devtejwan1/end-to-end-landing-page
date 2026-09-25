# Hermes and OpenClaw install

The skill is the repository. `SKILL.md` must stay at the root so Hermes can index `name` and `description`.

## Hermes

```bash
hermes skills install https://github.com/<org>/end-to-end-landing-page.git --name end-to-end-landing-page
```

Chat equivalent:

```text
/skills install https://github.com/<org>/end-to-end-landing-page.git --name end-to-end-landing-page
```

Local path, when the checkout is already on disk:

```bash
hermes skills install /absolute/path/end-to-end-landing-page --name end-to-end-landing-page
```

Confirm with `hermes skills list` or `/skills list`. The agent should load the skill for landing pages, pixels, consent, and Shopify checkout handoff.

## OpenClaw

Copy or clone into the skills folder the gateway already reads:

```bash
git clone https://github.com/<org>/end-to-end-landing-page.git ~/.openclaw/skills/end-to-end-landing-page
```

Restart is not required for a folder copy if the runtime watches the skills directory. If it does not, start a new session and ask for a landing page so the description can match.

## Humans

Use the starter without an agent:

```bash
git clone https://github.com/<org>/end-to-end-landing-page.git
cd end-to-end-landing-page
npm install
npm run dev -w end-to-end-landing-page-template
```

Replace `<org>` with the GitHub org that hosts this repository. This package does not assume a remote.
