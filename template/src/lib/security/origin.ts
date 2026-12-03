/**
 * True only when the request carries an Origin header naming this host.
 * Browsers send Origin on every POST, so a request without one, or from
 * another site, did not come from this page.
 */
export function isSameOriginRequest(headers: Headers): boolean {
  const origin = headers.get("origin");
  const host = headers.get("x-forwarded-host") ?? headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
