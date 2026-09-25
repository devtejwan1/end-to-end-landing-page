"use client";

import { useState } from "react";
import type { RegionCode } from "@/lib/consent/types";
import { useConsent } from "./ConsentProvider";

export function ConsentBanner({ region }: { region: RegionCode }) {
  const { consent, ready, save, reject } = useConsent();
  const [open, setOpen] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [preferences, setPreferences] = useState(false);
  const [saleOfData, setSaleOfData] = useState(false);

  if (!ready || consent.source !== "default") return null;

  const strict = region === "eea" || region === "uk" || region === "unknown";

  return (
    <section
      aria-label="Cookie and privacy choices"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white p-4 shadow-lg sm:p-6"
    >
      <div className="mx-auto flex max-w-3xl flex-col gap-4">
        <p className="text-sm leading-6 text-muted">
          {strict
            ? "Analytics and marketing stay off until you opt in. Necessary storage is always on."
            : "Sale or share of personal information stays off unless you allow it. A Global Privacy Control signal keeps that choice off."}
        </p>
        {open ? (
          <fieldset className="grid gap-2 text-sm">
            <legend className="font-medium text-ink">Categories</legend>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked disabled /> Necessary (always on)
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} /> Analytics
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={saleOfData}
                onChange={(e) => {
                  setSaleOfData(e.target.checked);
                  if (!e.target.checked) setMarketing(false);
                }}
              />{" "}
              Allow sale or share
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={marketing}
                disabled={!saleOfData}
                onChange={(e) => setMarketing(e.target.checked)}
              />{" "}
              Marketing
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={preferences} onChange={(e) => setPreferences(e.target.checked)} /> Preferences
            </label>
          </fieldset>
        ) : null}
        <div className="flex flex-col gap-2 sm:flex-row">
          <button type="button" className="rounded-md border border-ink px-4 py-2 text-sm font-medium" onClick={reject}>
            Reject non-essential
          </button>
          <button type="button" className="rounded-md border border-line px-4 py-2 text-sm font-medium" onClick={() => setOpen(true)}>
            Customize
          </button>
          <button
            type="button"
            className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white"
            onClick={() => (open ? save({ analytics, marketing, preferences, saleOfData }) : save({ analytics: true, marketing: true, preferences: true, saleOfData: true }))}
          >
            {open ? "Save choices" : "Accept all"}
          </button>
        </div>
      </div>
    </section>
  );
}
