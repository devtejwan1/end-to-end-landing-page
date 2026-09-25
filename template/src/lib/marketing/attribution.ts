import type { Attribution } from "./events";

const UTM_MAP = {
  utm_source: "utmSource",
  utm_medium: "utmMedium",
  utm_campaign: "utmCampaign",
  utm_term: "utmTerm",
  utm_content: "utmContent",
} as const;

export function readAttributionFromSearch(search: string): Attribution {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const attribution: Attribution = {};
  for (const [queryKey, field] of Object.entries(UTM_MAP)) {
    const value = params.get(queryKey)?.trim();
    if (value) attribution[field] = value.slice(0, 128);
  }
  return attribution;
}

export function readClickIds(cookieHeader: string): Pick<Attribution, "fbp" | "fbc"> {
  const jar = parseCookie(cookieHeader);
  const clickIds: Pick<Attribution, "fbp" | "fbc"> = {};
  if (jar._fbp) clickIds.fbp = jar._fbp;
  if (jar._fbc) clickIds.fbc = jar._fbc;
  return clickIds;
}

/** Build Meta fbc from fbclid. Call only after marketing consent. */
export function fbcFromFbclid(fbclid: string, nowMs: number): string {
  return `fb.1.${nowMs}.${fbclid.trim()}`;
}

function parseCookie(cookieHeader: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const part of cookieHeader.split(";")) {
    const index = part.indexOf("=");
    if (index === -1) continue;
    const key = part.slice(0, index).trim();
    const value = part.slice(index + 1).trim();
    if (key) out[key] = decodeURIComponent(value);
  }
  return out;
}
