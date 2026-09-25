export const CANONICAL_EVENTS = [
  "PageView",
  "ViewContent",
  "Lead",
  "AddToCart",
  "InitiateCheckout",
  "Purchase",
] as const;

export type CanonicalEventName = (typeof CANONICAL_EVENTS)[number];

export interface EventParams {
  contentId?: string;
  contentName?: string;
  contentType?: string;
  currency?: string;
  value?: number;
  numItems?: number;
  transactionId?: string;
}

export interface Attribution {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmTerm?: string;
  utmContent?: string;
  fbp?: string;
  fbc?: string;
}

export interface CanonicalEvent {
  name: CanonicalEventName;
  eventId: string;
  occurredAt: string;
  params?: EventParams;
  attribution?: Attribution;
}

export function isCanonicalEventName(value: string): value is CanonicalEventName {
  return (CANONICAL_EVENTS as readonly string[]).includes(value);
}

export function isMarketingEvent(name: CanonicalEventName): boolean {
  return name !== "PageView";
}
