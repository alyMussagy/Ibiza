import type { NextConfig } from "next";
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=()" },
];
// /media define a sua própria CSP (sandbox), que não pode ser substituída.
const framingHeaders = [
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'" },
  { key: "X-Frame-Options", value: "DENY" },
];
const headers = async () => [
  { source: "/:path*", headers: securityHeaders },
  { source: "/((?!media/).*)", headers: framingHeaders },
];
const config: NextConfig = {
  headers,
  poweredByHeader: false,
  images: { qualities: [75, 90] },
};
export default config;
