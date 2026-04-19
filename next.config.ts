import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

// Nonce tabanlı CSP için script-src hash'leri
// Turnstile script hash'i (development'ta 'unsafe-inline' gerekli)
const getScriptSrc = () => {
  if (isDev) {
    return "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://challenges.cloudflare.com";
  }
  // Production: CSP için 'unsafe-inline' ve 'unsafe-eval' eklendi
  // (Next.js hydration ve chunk loading için gerekli)
  return "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://challenges.cloudflare.com";
};

const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=31536000; includeSubDomains; preload",
  },
  {
    key: "Cross-Origin-Opener-Policy",
    value: "same-origin",
  },
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      getScriptSrc(),
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' data: https://*.supabase.co https://i.ibb.co https://*.ibb.co https://altinbas.edu.tr blob:",
      "connect-src 'self' https://*.supabase.co https://formspree.io https://challenges.cloudflare.com https://*.upstash.io",
      "frame-src https://challenges.cloudflare.com",
      "base-uri 'self'",
      "form-action 'self'",
    ].join("; "),
  },
];

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "*.supabase.co" },
      { protocol: "https", hostname: "i.ibb.co" },
      { protocol: "https", hostname: "*.ibb.co" },
      { protocol: "https", hostname: "altinbas.edu.tr" },
      { protocol: "https", hostname: "*.altinbas.edu.tr" },
    ],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
