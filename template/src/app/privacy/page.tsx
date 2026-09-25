import type { Metadata } from "next";
import { getPublicEnv } from "@/lib/env/public";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  const env = getPublicEnv();
  const entity = env.legalEntityName ?? "Required input: legal entity name";
  const contact = env.contactEmail ?? "Required input: contact email";
  return (
    <main id="main" className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Privacy</h1>
      <div className="mt-6 grid gap-4 text-sm leading-6 text-muted">
        <p>
          {entity} operates this site. This template does not name a real company until NEXT_PUBLIC_LEGAL_ENTITY_NAME is set.
        </p>
        <p>Contact: {contact}</p>
        <p>
          Analytics and marketing tags stay unloaded until consent. A Global Privacy Control signal is treated as do-not-sell, and marketing is forced off.
        </p>
        <p>
          Lead events do not include the email address. Purchase events are not sent by this app when Shopify owns checkout.
        </p>
        <p>Data collected for a configured form endpoint is limited to the fields on that form and is not copied into advertising tags.</p>
      </div>
    </main>
  );
}
