/**
 * Security headers configuration for Next.js.
 * Applied via next.config.ts `headers()` and reinforced via middleware where needed.
 *
 * Notes:
 *  - CSP is permissive enough for Next.js dev + image CDNs, but locks down
 *    script sources to self. Adjust in production as needed.
 *  - We do NOT return stack traces to the client (see error handlers).
 */
import type { MetadataRoute } from "next";

export const securityHeaders = [
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "X-Frame-Options",
    value: "SAMEORIGIN",
  },
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  {
    key: "Permissions-Policy",
    value:
      "camera=(), microphone=(), geolocation=(), browsing-topics=(), interest-cohort=()",
  },
  {
    key: "X-DNS-Prefetch-Control",
    value: "on",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  // CSP — allows self, inline styles (Next.js requires), images from common CDNs
  // and data: URIs (for placeholder images). Scripts restricted to self + unsafe-inline
  // for Next.js dev. Tighten 'unsafe-inline' in production with nonces if needed.
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: https: blob:",
      "font-src 'self' data:",
      "connect-src 'self' https:",
      "frame-ancestors 'self'",
      "base-uri 'self'",
      "form-action 'self' https://wa.me",
    ].join("; "),
  },
];

export function buildSecurityHeaders(): MetadataRoute.Headers {
  return securityHeaders.map((h) => ({ key: h.key, value: h.value }));
}
