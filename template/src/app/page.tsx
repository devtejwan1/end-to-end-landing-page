import { LeadForm } from "@/components/LeadForm";
import { getPublicEnv } from "@/lib/env/public";

export default function HomePage() {
  const env = getPublicEnv();
  return (
    <main id="main" className="mx-auto max-w-3xl px-4 py-16">
      <p className="text-sm font-medium text-accent">Starter</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">A landing page that waits for consent.</h1>
      <p className="mt-4 max-w-xl text-lg text-muted">
        Replace this copy with approved claims. Vendor accounts, the legal entity, and the checkout URL are required inputs and are not included.
      </p>
      <section id="lead" aria-labelledby="lead-title" className="mt-12 rounded-xl border border-line bg-white p-6">
        <h2 id="lead-title" className="text-xl font-semibold">
          Talk with the team
        </h2>
        <LeadForm endpoint={env.formEndpoint} />
      </section>
    </main>
  );
}
