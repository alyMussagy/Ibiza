import path from "node:path";
import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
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

const nextConfig: NextConfig = {
  headers,
  poweredByHeader: false,
  turbopack: { root: path.resolve(__dirname, "../..") },
  images: { remotePatterns: [{ protocol: "https", hostname: "ibiza-mz.vercel.app", pathname: "/brand/ibiza-oficial.png" }] },
};

export default nextConfig;
