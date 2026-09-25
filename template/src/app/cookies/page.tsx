import type { Metadata } from "next";

export const metadata: Metadata = { title: "Cookies" };

const ROWS = [
  ["Necessary", "e2e_lp_consent_v1", "Stores the consent choice", "First party", "Until cleared"],
  ["Analytics", "Set by GA4 or GTM after consent", "Measurement", "Vendor, only if configured", "Vendor policy"],
  ["Marketing", "_fbp, _fbc, TikTok and Meta cookies", "Advertising and deduplication", "Vendor, only after marketing consent", "Vendor policy"],
];

export default function CookiesPage() {
  return (
    <main id="main" className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Cookies</h1>
      <p className="mt-4 text-sm leading-6 text-muted">
        Non-essential cookies are not written before consent. Rejecting non-essential cookies leaves only the consent record.
      </p>
      <div className="mt-8 overflow-x-auto">
        <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-line">
              {["Category", "Name", "Purpose", "Party", "Duration"].map((heading) => (
                <th key={heading} scope="col" className="px-2 py-2 font-medium">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => (
              <tr key={row[0]} className="border-b border-line align-top">
                {row.map((cell) => (
                  <td key={cell} className="px-2 py-3 text-muted">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
