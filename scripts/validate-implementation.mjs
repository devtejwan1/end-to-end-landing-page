#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const target = path.resolve(process.argv[2] || "template");
const skip = new Set(["node_modules", ".next", ".git", "coverage", "dist"]);

function walk(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (skip.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, acc);
    else acc.push(full);
  }
  return acc;
}

const files = walk(target);
const corpus = files
  .filter((file) => /\.(ts|tsx|js|mjs|jsx|md|json|css)$/.test(file) || file.endsWith(".env.example") || file.endsWith(".example"))
  .map((file) => ({ rel: path.relative(target, file), text: fs.readFileSync(file, "utf8") }));

const joined = corpus.map((file) => file.text).join("\n");
const checks = [];

function check(id, ok, detail, hint) {
  checks.push({ id, ok, detail, hint });
}

function has(pattern) {
  return corpus.find((file) => pattern.test(file.text));
}

check(
  "canonical-events",
  ["PageView", "ViewContent", "Lead", "AddToCart", "InitiateCheckout", "Purchase"].every((name) => joined.includes(name)),
  "Canonical event names",
  "Define PageView, ViewContent, Lead, AddToCart, InitiateCheckout, and Purchase in one shared module.",
);
check("event-id", /createEventId|event_id/.test(joined), "Deterministic event id", "Add createEventId and pass the same event_id to browser and server payloads.");
check("consent-adapter", /CmpAdapter/.test(joined), "CMP adapter interface", "Export a CmpAdapter with read() and subscribe().");
check(
  "consent-default-deny",
  /analytics:\s*false/.test(joined) && /marketing:\s*false/.test(joined),
  "Denied-by-default consent",
  "Default analytics and marketing to false before a choice is stored.",
);
check("gpc", /globalPrivacyControl|do-not-sell|saleOfData/.test(joined), "GPC and do-not-sell", "Honor Global Privacy Control by forcing marketing off and sale/share off.");
check(
  "shopify-purchase-guard",
  /checkoutOwner/.test(joined) && /Shopify owns checkout/.test(joined),
  "Shopify Purchase suppression",
  "Refuse Purchase when checkoutOwner is shopify so Shopify remains the only Purchase sender.",
);
check("datalayer", /dataLayer/.test(joined), "dataLayer handoff", "Push canonical events to window.dataLayer after consent.");
check("meta-capi", /event_id/.test(joined) && /CAPI|capi|graph\.facebook\.com/.test(joined), "Meta CAPI handoff", "Build a server payload that reuses the browser event_id.");
check("ga4-gtm", /GA4|gtag|GTM-/.test(joined) && /googletagmanager/.test(joined), "GA4 and GTM", "Load GA4 or GTM only after analytics consent, and do not load both.");
check("tiktok", /tiktok|ttq/.test(joined), "TikTok", "Load TikTok only after marketing consent and a configured pixel id.");
check("privacy-page", has(/privacy\/page\.tsx$/) || corpus.some((file) => file.rel.endsWith("privacy/page.tsx")), "Privacy page", "Add an App Router privacy page.");
check("cookies-page", corpus.some((file) => file.rel.endsWith("cookies/page.tsx")), "Cookie page", "Add an App Router cookies page.");
check(
  "env-example",
  corpus.some((file) => file.rel.endsWith(".env.example") && file.text.includes("NEXT_PUBLIC_META_PIXEL_ID=") && !/EAA[A-Za-z0-9]{20,}/.test(file.text)),
  "Placeholder env example",
  "Add .env.example with empty values. Do not commit tokens.",
);
check("env-validation", /zod|z\.object\(/.test(joined), "Environment validation", "Validate public and server env with a schema and safe defaults.");
check(
  "security-headers",
  /X-Content-Type-Options/.test(joined) && /Referrer-Policy/.test(joined) && /Content-Security-Policy/.test(joined),
  "Security headers and CSP",
  "Set nosniff, Referrer-Policy, and a Content-Security-Policy header.",
);
check("osano", /osano/i.test(joined), "Osano example", "Ship an Osano adapter or example config that maps categories into ConsentState.");
check("utm-click-ids", /utm_source/.test(joined) && /_fbp/.test(joined) && /_fbc/.test(joined), "UTM fbp fbc", "Preserve utm params and _fbp/_fbc without writing them before consent.");
check("no-fake-links", !/href=["']#["']/.test(joined) && !/javascript:/.test(joined), "No fake links", "Remove href=\"#\" and javascript: URLs. Link only to real routes or configured https URLs.");
check(
  "no-secrets",
  !/AKIA[0-9A-Z]{16}/.test(joined) && !/sk_live_/.test(joined) && !/fbq\(['"]init['"],\s*['"]\d{8,}['"]\)/.test(joined),
  "No embedded credentials",
  "Remove live pixel ids, AWS keys, and secret tokens from source.",
);

const failed = checks.filter((item) => !item.ok);
console.log(`validate-implementation: ${target}`);
for (const item of checks) {
  console.log(`[${item.ok ? "PASS" : "FAIL"}] ${item.id} — ${item.detail}`);
  if (!item.ok) console.log(`       ${item.hint}`);
}
console.log(`Result: ${checks.length - failed.length} passed, ${failed.length} failed`);
process.exit(failed.length === 0 ? 0 : 1);
