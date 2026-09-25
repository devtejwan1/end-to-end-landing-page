import type { ConsentState } from "../consent/types";
import type { CheckoutOwner } from "../commerce/shopify";
import { createEventId } from "./event-id";
import type { Attribution, CanonicalEvent, CanonicalEventName, EventParams } from "./events";
import { gateEvent, selectVendors, type VendorConfig, type VendorId } from "./gate";

export interface DispatchPlan {
  allowed: boolean;
  reason?: string;
  event?: CanonicalEvent;
  vendors: VendorId[];
}

export async function planDispatch(input: {
  name: CanonicalEventName;
  idempotencyKey: string;
  siteId: string;
  consent: ConsentState;
  checkoutOwner: CheckoutOwner;
  vendors: VendorConfig;
  params?: EventParams;
  attribution?: Attribution;
  occurredAt?: string;
}): Promise<DispatchPlan> {
  const decision = gateEvent(input.name, input.consent, input.checkoutOwner);
  if (!decision.ok) return { allowed: false, reason: decision.reason, vendors: [] };

  const event: CanonicalEvent = {
    name: input.name,
    eventId: await createEventId({
      siteId: input.siteId,
      name: input.name,
      idempotencyKey: input.idempotencyKey,
    }),
    occurredAt: input.occurredAt ?? new Date().toISOString(),
    params: input.params,
    attribution: input.attribution,
  };

  return {
    allowed: true,
    event,
    vendors: selectVendors(input.name, input.consent, input.vendors),
  };
}
