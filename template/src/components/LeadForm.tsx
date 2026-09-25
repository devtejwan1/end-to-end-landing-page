"use client";

import { useState } from "react";
import { useConsent } from "./ConsentProvider";

export function LeadForm({ endpoint }: { endpoint?: string }) {
  const { track } = useConsent();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    setPending(true);
    const submissionId = crypto.randomUUID();
    if (!endpoint) {
      setStatus("Form endpoint is a required input. The address was not sent or stored.");
      setEmail("");
      setPending(false);
      return;
    }
    let target: URL;
    try {
      target = new URL(endpoint);
    } catch {
      setStatus("Form endpoint is not a valid URL. Nothing was sent.");
      setPending(false);
      return;
    }
    if (target.protocol !== "https:") {
      setStatus("Form endpoint must use https. Nothing was sent.");
      setPending(false);
      return;
    }
    const response = await fetch(target.toString(), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email }),
    });
    if (!response.ok) {
      setStatus("The form endpoint rejected the request. The marketing event was not sent.");
      setPending(false);
      return;
    }
    await track("Lead", submissionId, { contentName: "lead", contentType: "form" });
    setEmail("");
    setStatus("Request received. The lead event omits the email address.");
    setPending(false);
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 grid gap-3" noValidate={false}>
      <label className="grid gap-1 text-sm font-medium" htmlFor="email">
        Email
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="rounded-md border border-line bg-white px-3 py-2 text-base font-normal"
        />
      </label>
      <button type="submit" disabled={pending} className="rounded-md bg-ink px-4 py-3 text-sm font-medium text-white disabled:opacity-60">
        {pending ? "Sending" : "Request a walkthrough"}
      </button>
      <p role="status" className="min-h-6 text-sm text-muted">
        {status}
      </p>
    </form>
  );
}
