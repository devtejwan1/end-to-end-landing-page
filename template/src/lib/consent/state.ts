import type { ConsentChoice, ConsentState, RegionCode } from "./types";

export function isRegionCode(value: string): value is RegionCode {
  return value === "eea" || value === "uk" || value === "us" || value === "unknown";
}

/**
 * Denied-by-default. Unknown regions use the stricter opt-in stance.
 * Global Privacy Control forces marketing off and do-not-sell on.
 */
export function defaultConsent(region: RegionCode, gpc: boolean, now = new Date()): ConsentState {
  return normalizeConsent(
    {
      necessary: true,
      analytics: false,
      marketing: false,
      preferences: false,
      saleOfData: false,
      region,
      gpc,
      source: gpc ? "gpc" : "default",
      updatedAt: now.toISOString(),
    },
    now,
  );
}

export function consentFromChoice(
  region: RegionCode,
  gpc: boolean,
  choice: ConsentChoice,
  source: ConsentState["source"],
  now = new Date(),
): ConsentState {
  return normalizeConsent(
    {
      necessary: true,
      analytics: choice.analytics,
      marketing: choice.marketing,
      preferences: choice.preferences,
      saleOfData: choice.saleOfData,
      region,
      gpc,
      source,
      updatedAt: now.toISOString(),
    },
    now,
  );
}

/** GPC and do-not-sell override a stale or overly broad CMP snapshot. */
export function normalizeConsent(state: ConsentState, now = new Date()): ConsentState {
  const gpc = state.gpc;
  const saleOfData = gpc ? false : state.saleOfData;
  const marketing = gpc || !saleOfData ? false : state.marketing;
  return {
    ...state,
    necessary: true,
    gpc,
    saleOfData,
    marketing,
    updatedAt: state.updatedAt || now.toISOString(),
  };
}

export function readGpc(signal: { globalPrivacyControl?: boolean } | null | undefined): boolean {
  return signal?.globalPrivacyControl === true;
}
