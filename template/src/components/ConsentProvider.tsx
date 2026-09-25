"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { consentFromChoice, defaultConsent, readGpc } from "@/lib/consent/state";
import type { ConsentChoice, ConsentState, RegionCode } from "@/lib/consent/types";
import { osanoScriptSrc } from "@/lib/consent/osano";
import type { CheckoutOwner } from "@/lib/commerce/shopify";
import { fbcFromFbclid, readAttributionFromSearch, readClickIds } from "@/lib/marketing/attribution";
import type { Attribution, CanonicalEventName, EventParams } from "@/lib/marketing/events";
import { planDispatch } from "@/lib/marketing/plan";
import { createDeduper, dataLayerEvent, metaBrowserArgs } from "@/lib/marketing/payloads";
import type { VendorConfig } from "@/lib/marketing/gate";

const STORAGE_KEY = "e2e_lp_consent_v1";
const ATTR_KEY = "e2e_lp_attr_v1";
const deduper = createDeduper();

interface ConsentContextValue {
  consent: ConsentState;
  ready: boolean;
  save: (choice: ConsentChoice) => void;
  reject: () => void;
  track: (name: CanonicalEventName, idempotencyKey: string, params?: EventParams) => Promise<string | null>;
}

const ConsentContext = createContext<ConsentContextValue | null>(null);

export interface ConsentProviderProps {
  siteId: string;
  region: RegionCode;
  checkoutOwner: CheckoutOwner;
  vendors: VendorConfig;
  osanoCustomerId?: string;
  osanoConfigId?: string;
  children: React.ReactNode;
}

export function ConsentProvider({
  siteId,
  region,
  checkoutOwner,
  vendors,
  osanoCustomerId,
  osanoConfigId,
  children,
}: ConsentProviderProps) {
  const [consent, setConsent] = useState<ConsentState>(() => defaultConsent(region, false));
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const gpc = readGpc(navigator as Navigator & { globalPrivacyControl?: boolean });
    const stored = readStored(region, gpc);
    setConsent(stored ?? defaultConsent(region, gpc));
    const src = osanoCustomerId && osanoConfigId ? osanoScriptSrc(osanoCustomerId, osanoConfigId) : null;
    if (src) injectScript(src, "osano-cmp");
    setReady(true);
  }, [osanoConfigId, osanoCustomerId, region]);

  const value = useMemo<ConsentContextValue>(
    () => ({
      consent,
      ready,
      save(choice) {
        const gpc = readGpc(navigator as Navigator & { globalPrivacyControl?: boolean });
        const next = consentFromChoice(region, gpc, choice, "banner");
        persist(next);
        setConsent(next);
      },
      reject() {
        const gpc = readGpc(navigator as Navigator & { globalPrivacyControl?: boolean });
        const next = consentFromChoice(
          region,
          gpc,
          { analytics: false, marketing: false, preferences: false, saleOfData: false },
          "banner",
        );
        persist(next);
        setConsent(next);
      },
      async track(name, idempotencyKey, params) {
        const plan = await planDispatch({
          name,
          idempotencyKey,
          siteId,
          consent,
          checkoutOwner,
          vendors,
          params,
          attribution: currentAttribution(consent),
        });
        if (!plan.allowed || !plan.event) return null;
        if (!deduper.firstTime(plan.event.eventId)) return plan.event.eventId;
        executePlan(plan.vendors, plan.event);
        return plan.event.eventId;
      },
    }),
    [checkoutOwner, consent, ready, region, siteId, vendors],
  );

  return <ConsentContext.Provider value={value}>{children}</ConsentContext.Provider>;
}

export function useConsent() {
  const ctx = useContext(ConsentContext);
  if (!ctx) throw new Error("useConsent must be used inside ConsentProvider");
  return ctx;
}

function executePlan(vendors: string[], event: Parameters<typeof dataLayerEvent>[0]) {
  if (vendors.includes("datalayer")) {
    const layer = ((window as Window & { dataLayer?: Record<string, string | number>[] }).dataLayer ??= []);
    layer.push(dataLayerEvent(event));
  }
  if (vendors.includes("meta")) {
    const fbq = (window as Window & { fbq?: (...args: unknown[]) => void }).fbq;
    const args = metaBrowserArgs(event);
    fbq?.("track", args.name, args.params, args.options);
  }
  if (vendors.includes("ga4")) {
    const gtag = (window as Window & { gtag?: (...args: unknown[]) => void }).gtag;
    gtag?.("event", event.name, { ...dataLayerEvent(event) });
  }
  if (vendors.includes("tiktok")) {
    const ttq = (window as Window & { ttq?: { track: (...args: unknown[]) => void } }).ttq;
    ttq?.track(event.name, dataLayerEvent(event), { event_id: event.eventId });
  }
  if (vendors.includes("meta_capi")) {
    void fetch("/api/marketing/events", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ event, consentGranted: true }),
    });
  }
}

function currentAttribution(consent: ConsentState): Attribution {
  if (!consent.marketing && !consent.analytics) return {};
  const fromUrl = readAttributionFromSearch(window.location.search);
  const stored = readAttr();
  const merged = { ...stored, ...fromUrl, ...readClickIds(document.cookie) };
  if (consent.marketing) {
    const fbclid = new URLSearchParams(window.location.search).get("fbclid");
    if (fbclid && !merged.fbc) merged.fbc = fbcFromFbclid(fbclid, Date.now());
    sessionStorage.setItem(ATTR_KEY, JSON.stringify(merged));
  }
  return merged;
}

function readAttr(): Attribution {
  try {
    const raw = sessionStorage.getItem(ATTR_KEY);
    return raw ? (JSON.parse(raw) as Attribution) : {};
  } catch {
    return {};
  }
}

function persist(state: ConsentState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function readStored(region: RegionCode, gpc: boolean): ConsentState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ConsentState;
    return consentFromChoice(
      region,
      gpc,
      {
        analytics: parsed.analytics,
        marketing: parsed.marketing,
        preferences: parsed.preferences,
        saleOfData: parsed.saleOfData,
      },
      parsed.source === "osano" ? "osano" : "banner",
    );
  } catch {
    return null;
  }
}

function injectScript(src: string, id: string) {
  if (document.getElementById(id)) return;
  const script = document.createElement("script");
  script.id = id;
  script.src = src;
  script.async = true;
  document.head.appendChild(script);
}
