import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  redirects() {
    return [
      {
        source: "/services",
        destination: "/capabilities",
        permanent: true,
      },
      {
        source: "/services/brand-identity",
        destination: "/capabilities/brand-identity",
        permanent: true,
      },
      {
        source: "/services/websites",
        destination: "/capabilities/websites",
        permanent: true,
      },
      {
        source: "/services/visual-production",
        destination: "/capabilities/visual-production",
        permanent: true,
      },
      {
        source: "/services/social-presence",
        destination: "/capabilities/social-presence",
        permanent: true,
      },
      {
        source: "/services/:slug",
        destination: "/capabilities",
        permanent: true,
      },
      {
        source: "/work/egg-express-pos",
        destination: "/work",
        permanent: true,
      },
      {
        source: "/work/procedural-ink-engine",
        destination: "/work",
        permanent: true,
      },
    ];
  },
  headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
      {
        source: "/:file(llms\\.txt|llms-full\\.txt|pricing\\.md)",
        headers: [
          { key: "Content-Type", value: "text/plain; charset=utf-8" },
          { key: "Cache-Control", value: "public, max-age=3600, stale-while-revalidate=86400" },
        ],
      },
      {
        source: "/(images|videos|logos)/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" },
        ],
      },
      {
        source: "/:asset(og\\.png|favicon\\.ico)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" },
        ],
      },
      {
        source: "/for-ai",
        headers: [
          {
            key: "Link",
            value:
              '</llms-full.txt>; rel="alternate"; type="text/plain", </llms.txt>; rel="alternate"; type="text/plain", </pricing.md>; rel="alternate"; type="text/plain"',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
