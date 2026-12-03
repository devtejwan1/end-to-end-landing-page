import { NextResponse } from "next/server";
import { getPublicEnv } from "@/lib/env/public";
import { getServerEnv } from "@/lib/env/server";
import { gateEvent } from "@/lib/marketing/gate";
import { metaCapiPayload } from "@/lib/marketing/payloads";
import { canonicalEventSchema } from "@/lib/marketing/schema";
import { defaultConsent } from "@/lib/consent/state";
import { isSameOriginRequest } from "@/lib/security/origin";

export async function POST(request: Request) {
  if (!isSameOriginRequest(request.headers)) {
    return NextResponse.json({ status: "rejected", reason: "Cross-site requests are not accepted" }, { status: 403 });
  }
  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ status: "rejected", reason: "JSON body is required" }, { status: 400 });
  }
  const record = body as { event?: unknown; consentGranted?: boolean };
  const parsed = canonicalEventSchema.safeParse(record.event);
  if (!parsed.success) {
    return NextResponse.json({ status: "rejected", issues: parsed.error.issues.map((issue) => issue.message) }, { status: 400 });
  }

  const env = getPublicEnv();
  const consent = defaultConsent(env.defaultRegion, false);
  const decision = gateEvent(parsed.data.name, { ...consent, marketing: record.consentGranted === true, saleOfData: record.consentGranted === true }, env.checkoutOwner);
  if (!decision.ok) {
    return NextResponse.json({ status: "blocked", reason: decision.reason }, { status: 403 });
  }

  const server = getServerEnv();
  if (!server.metaCapiAccessToken || !env.metaPixelId) {
    return NextResponse.json({
      status: "skipped",
      reason: "META_CAPI_ACCESS_TOKEN and NEXT_PUBLIC_META_PIXEL_ID are required inputs",
      eventId: parsed.data.eventId,
    });
  }

  const payload = metaCapiPayload(parsed.data, env.siteUrl);
  const userData = payload.data[0]?.user_data;
  if (userData) {
    const agent = request.headers.get("user-agent");
    if (agent) userData.client_user_agent = agent.slice(0, 512);
    const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
    if (forwarded) userData.client_ip_address = forwarded;
  }

  const response = await fetch(`https://graph.facebook.com/${server.metaGraphVersion}/${env.metaPixelId}/events`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ...payload, access_token: server.metaCapiAccessToken }),
  });

  if (!response.ok) {
    return NextResponse.json({ status: "upstream_error", eventId: parsed.data.eventId }, { status: 502 });
  }
  return NextResponse.json({ status: "forwarded", eventId: parsed.data.eventId });
}
