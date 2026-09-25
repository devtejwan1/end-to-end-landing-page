import { consentFromChoice, isRegionCode } from "./state";
import type { CmpAdapter, ConsentState, RegionCode } from "./types";

/**
 * Osano category values observed by the CMP: ACCEPT or DENY.
 * Customer id and config id are required inputs and are not shipped here.
 */
export interface OsanoConsentMap {
  ANALYTICS?: string;
  MARKETING?: string;
  PERSONALIZATION?: string;
  ESSENTIAL?: string;
  OPT_OUT?: string;
}

interface OsanoCm {
  getConsent?: () => OsanoConsentMap;
  addEventListener?: (event: string, listener: () => void) => void;
  removeEventListener?: (event: string, listener: () => void) => void;
  showDrawer?: () => void;
}

export interface OsanoGlobal {
  cm?: OsanoCm;
}

export function mapOsanoConsent(
  categories: OsanoConsentMap,
  region: RegionCode,
  gpc: boolean,
  now = new Date(),
): ConsentState {
  const accepted = (value: string | undefined) => value === "ACCEPT";
  const optedOut = categories.OPT_OUT === "ACCEPT";
  return consentFromChoice(
    region,
    gpc,
    {
      analytics: accepted(categories.ANALYTICS),
      marketing: accepted(categories.MARKETING) && !optedOut,
      preferences: accepted(categories.PERSONALIZATION),
      saleOfData: !optedOut && accepted(categories.MARKETING),
    },
    "osano",
    now,
  );
}

export function createOsanoAdapter(input: {
  getOsano: () => OsanoGlobal | undefined;
  region: RegionCode;
  gpc: boolean;
}): CmpAdapter {
  return {
    name: "osano",
    read() {
      const consent = input.getOsano()?.cm?.getConsent?.();
      if (!consent) return null;
      return mapOsanoConsent(consent, input.region, input.gpc);
    },
    subscribe(listener) {
      const cm = input.getOsano()?.cm;
      if (!cm?.addEventListener || !cm.removeEventListener) return () => undefined;
      const handler = () => {
        const next = this.read();
        if (next) listener(next);
      };
      cm.addEventListener("osano-cm-consent-saved", handler);
      return () => cm.removeEventListener?.("osano-cm-consent-saved", handler);
    },
    openPreferences() {
      input.getOsano()?.cm?.showDrawer?.();
    },
  };
}

export function osanoScriptSrc(customerId: string, configId: string): string | null {
  if (!/^[A-Za-z0-9_-]{4,128}$/.test(customerId) || !/^[A-Za-z0-9_-]{4,128}$/.test(configId)) {
    return null;
  }
  return `https://cmp.osano.com/${customerId}/${configId}/osano.js`;
}

export function parseRegion(value: string | undefined): RegionCode {
  if (value && isRegionCode(value)) return value;
  return "unknown";
}
