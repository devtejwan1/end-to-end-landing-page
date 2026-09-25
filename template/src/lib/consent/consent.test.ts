import { describe, expect, it } from "vitest";
import { parsePublicEnv } from "../env/public";
import { createOsanoAdapter, mapOsanoConsent, osanoScriptSrc } from "./osano";
import { defaultConsent, normalizeConsent, readGpc } from "./state";

describe("consent defaults", () => {
  it("denies non-essential storage and honors Global Privacy Control", () => {
    const denied = defaultConsent("eea", false);
    expect(denied.analytics).toBe(false);
    expect(denied.marketing).toBe(false);
    expect(denied.saleOfData).toBe(false);
    expect(denied.necessary).toBe(true);

    const forced = normalizeConsent({ ...denied, marketing: true, saleOfData: true, gpc: true });
    expect(forced.marketing).toBe(false);
    expect(forced.saleOfData).toBe(false);
    expect(readGpc({ globalPrivacyControl: true })).toBe(true);
  });

  it("maps Osano categories and ignores a missing CMP", () => {
    const mapped = mapOsanoConsent({ ANALYTICS: "ACCEPT", MARKETING: "DENY" }, "uk", false);
    expect(mapped.analytics).toBe(true);
    expect(mapped.marketing).toBe(false);
    const adapter = createOsanoAdapter({ getOsano: () => undefined, region: "us", gpc: false });
    expect(adapter.read()).toBeNull();
    expect(osanoScriptSrc("REQUIRED", "bad id")).toBeNull();
  });
});

describe("public env", () => {
  it("accepts an empty configuration and rejects a malformed pixel id", () => {
    const config = parsePublicEnv({});
    expect(config.checkoutOwner).toBe("shopify");
    expect(config.metaPixelId).toBeUndefined();
    expect(() => parsePublicEnv({ NEXT_PUBLIC_META_PIXEL_ID: "not-a-pixel" })).toThrow();
  });
});
