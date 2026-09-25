import { describe, expect, it } from "vitest";
import { defaultConsent } from "../consent/state";
import { readAttributionFromSearch, readClickIds } from "./attribution";
import { createEventId } from "./event-id";
import { gateEvent, selectVendors } from "./gate";
import { planDispatch } from "./plan";
import { createDeduper, metaBrowserArgs, metaCapiPayload } from "./payloads";
import { canonicalEventSchema } from "./schema";

const granted = {
  ...defaultConsent("eea", false),
  analytics: true,
  marketing: true,
  saleOfData: true,
  source: "banner" as const,
};

describe("event validation", () => {
  it("rejects unknown events and raw personal data", () => {
    const unknown = canonicalEventSchema.safeParse({
      name: "Subscribe",
      eventId: "a".repeat(64),
      occurredAt: new Date().toISOString(),
    });
    expect(unknown.success).toBe(false);

    const pii = canonicalEventSchema.safeParse({
      name: "Lead",
      eventId: "b".repeat(64),
      occurredAt: new Date().toISOString(),
      email: "person@example.com",
    });
    expect(pii.success).toBe(false);
  });

  it("requires purchase commerce fields", () => {
    const missing = canonicalEventSchema.safeParse({
      name: "Purchase",
      eventId: "c".repeat(64),
      occurredAt: new Date().toISOString(),
      params: { currency: "USD" },
    });
    expect(missing.success).toBe(false);
  });
});

describe("event id dedup", () => {
  it("is stable and shared by browser and server payloads", async () => {
    const first = await createEventId({ siteId: "unset-site", name: "Purchase", idempotencyKey: "order-1" });
    const second = await createEventId({ siteId: "unset-site", name: "Purchase", idempotencyKey: "order-1" });
    const other = await createEventId({ siteId: "unset-site", name: "Purchase", idempotencyKey: "order-2" });
    expect(first).toBe(second);
    expect(first).not.toBe(other);

    const event = {
      name: "Lead" as const,
      eventId: first,
      occurredAt: "2026-09-25T12:00:00.000Z",
      params: { contentName: "lead" },
    };
    expect(metaBrowserArgs(event).options.eventID).toBe(metaCapiPayload(event).data[0]?.event_id);

    const deduper = createDeduper();
    expect(deduper.firstTime(first)).toBe(true);
    expect(deduper.firstTime(first)).toBe(false);
  });
});

describe("consent gating and Shopify purchase", () => {
  it("blocks tracking before consent and blocks Purchase when Shopify owns checkout", async () => {
    const denied = defaultConsent("unknown", false);
    expect(gateEvent("Lead", denied, "app").ok).toBe(false);
    expect(gateEvent("Purchase", granted, "shopify").ok).toBe(false);

    const plan = await planDispatch({
      name: "Purchase",
      idempotencyKey: "order-9",
      siteId: "unset-site",
      consent: granted,
      checkoutOwner: "shopify",
      vendors: { metaCapiConfigured: true, metaPixelId: "1234567890" },
      params: { transactionId: "order-9", currency: "USD", value: 10 },
    });
    expect(plan.allowed).toBe(false);
    expect(plan.vendors).toEqual([]);
  });

  it("allows an app-owned Purchase only with marketing consent and skips GA4 when GTM is set", () => {
    expect(gateEvent("Purchase", granted, "app").ok).toBe(true);
    expect(gateEvent("Purchase", { ...granted, gpc: true, marketing: true, saleOfData: true }, "app").ok).toBe(false);
    const vendors = selectVendors("PageView", granted, {
      metaCapiConfigured: false,
      ga4MeasurementId: "G-TEST123",
      gtmContainerId: "GTM-TEST",
    });
    expect(vendors).toContain("gtm");
    expect(vendors).not.toContain("ga4");
  });
});

describe("attribution", () => {
  it("keeps UTM, fbp, and fbc and drops unrelated query keys", () => {
    expect(readAttributionFromSearch("?utm_source=ad&utm_medium=paid&fbclid=1&unrelated=no")).toEqual({
      utmSource: "ad",
      utmMedium: "paid",
    });
    expect(readClickIds("_fbp=fb.1.1; _fbc=fb.1.2.abc")).toEqual({ fbp: "fb.1.1", fbc: "fb.1.2.abc" });
  });
});
