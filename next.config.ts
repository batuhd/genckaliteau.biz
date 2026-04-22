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
      "img-src 'self' data: https://*.supabase.co https://i.ibb.co https://*.ibb.co https://altinbas.edu.tr https://res.cloudinary.com blob:",
      "connect-src 'self' https://*.supabase.co https://formspree.io https://challenges.cloudflare.com https://*.upstash.io",
      "frame-src https://challenges.cloudflare.com",
      "media-src 'self' https://res.cloudinary.com https://*.supabase.co blob:",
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
      { protocol: "https", hostname: "res.cloudinary.com" },
    ],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
      // Next.js static assets — immutable, 1 year cache
      {
        source: "/_next/static/(.*)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      // Local images & fonts — 30 days cache
      {
        source: "/(images|fonts)/(.*)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=2592000, stale-while-revalidate=86400",
          },
        ],
      },
      // Optimized images via Next.js Image — 30 days
      {
        source: "/_next/image(.*)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=2592000, stale-while-revalidate=86400",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
