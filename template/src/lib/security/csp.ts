/**
 * Starter policy is report-only until CSP_ENFORCE=true.
 * Replace 'unsafe-inline' with nonces before enforcement.
 * Add CMP and tag-manager hosts only after the consent review approves them.
 */
export function buildContentSecurityPolicy(): string {
  return [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    "img-src 'self' data:",
    "font-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "script-src 'self' 'unsafe-inline'",
    "connect-src 'self'",
  ].join("; ");
}
