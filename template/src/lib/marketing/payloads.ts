import type { CanonicalEvent } from "./events";

export interface MetaCapiPayload {
  data: Array<{
    event_name: string;
    event_time: number;
    event_id: string;
    action_source: "website";
    event_source_url?: string;
    custom_data?: Record<string, string | number>;
    user_data?: {
      fbp?: string;
      fbc?: string;
      client_user_agent?: string;
      client_ip_address?: string;
    };
  }>;
}

export function metaBrowserArgs(event: CanonicalEvent): {
  command: "track";
  name: string;
  params: Record<string, string | number>;
  options: { eventID: string };
} {
  return {
    command: "track",
    name: event.name,
    params: customData(event),
    options: { eventID: event.eventId },
  };
}

export function metaCapiPayload(event: CanonicalEvent, sourceUrl?: string): MetaCapiPayload {
  const userData: NonNullable<MetaCapiPayload["data"][number]["user_data"]> = {};
  if (event.attribution?.fbp) userData.fbp = event.attribution.fbp;
  if (event.attribution?.fbc) userData.fbc = event.attribution.fbc;
  return {
    data: [
      {
        event_name: event.name,
        event_time: Math.floor(Date.parse(event.occurredAt) / 1000),
        event_id: event.eventId,
        action_source: "website",
        event_source_url: sourceUrl,
        custom_data: customData(event),
        user_data: userData,
      },
    ],
  };
}

export function dataLayerEvent(event: CanonicalEvent): Record<string, string | number> {
  return {
    event: event.name,
    event_id: event.eventId,
    ...customData(event),
  };
}

export function createDeduper() {
  const seen = new Set<string>();
  return {
    firstTime(id: string) {
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    },
  };
}

function customData(event: CanonicalEvent): Record<string, string | number> {
  const params = event.params;
  const data: Record<string, string | number> = {};
  if (!params) return data;
  if (params.contentId) data.content_ids = params.contentId;
  if (params.contentName) data.content_name = params.contentName;
  if (params.contentType) data.content_type = params.contentType;
  if (params.currency) data.currency = params.currency;
  if (params.value !== undefined) data.value = params.value;
  if (params.numItems !== undefined) data.num_items = params.numItems;
  if (params.transactionId) data.transaction_id = params.transactionId;
  return data;
}
