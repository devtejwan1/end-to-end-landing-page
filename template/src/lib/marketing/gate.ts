import type { ConsentState } from "../consent/types";
import { purchaseBlockReason, type CheckoutOwner } from "../commerce/shopify";
import type { CanonicalEventName } from "./events";

export interface GateDecision {
  ok: boolean;
  reason?: string;
}

export interface VendorConfig {
  metaPixelId?: string;
  ga4MeasurementId?: string;
  gtmContainerId?: string;
  tiktokPixelId?: string;
  metaCapiConfigured: boolean;
}

export type VendorId = "datalayer" | "meta" | "meta_capi" | "ga4" | "gtm" | "tiktok";

export function gateEvent(name: CanonicalEventName, consent: ConsentState, checkoutOwner: CheckoutOwner): GateDecision {
  if (name === "Purchase") {
    const blocked = purchaseBlockReason(checkoutOwner);
    if (blocked) return { ok: false, reason: blocked };
  }

  if (consent.gpc || !consent.saleOfData) {
    if (name !== "PageView") {
      return { ok: false, reason: "Marketing is off until sale/share is allowed and Global Privacy Control is clear" };
    }
  }

  if (name === "PageView") {
    if (!consent.analytics && !consent.marketing) {
      return { ok: false, reason: "PageView waits for analytics or marketing consent" };
    }
    return { ok: true };
  }

  if (!consent.marketing) {
    return { ok: false, reason: "Marketing consent is required before this event" };
  }

  return { ok: true };
}

/**
 * GA4 is omitted when GTM is configured so PageView is not collected twice.
 * dataLayer remains the handoff into GTM.
 */
export function selectVendors(name: CanonicalEventName, consent: ConsentState, config: VendorConfig): VendorId[] {
  const vendors: VendorId[] = [];
  if (consent.analytics || consent.marketing) vendors.push("datalayer");

  if (consent.analytics && config.gtmContainerId) {
    vendors.push("gtm");
  } else if (consent.analytics && config.ga4MeasurementId) {
    vendors.push("ga4");
  }

  const adsAllowed = consent.marketing && consent.saleOfData && !consent.gpc;
  if (adsAllowed && config.metaPixelId) vendors.push("meta");
  if (adsAllowed && config.metaCapiConfigured && (name === "Lead" || name === "Purchase" || name === "AddToCart" || name === "InitiateCheckout")) {
    vendors.push("meta_capi");
  }
  if (adsAllowed && config.tiktokPixelId) vendors.push("tiktok");
  return vendors;
}
