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
        headers: [{ key: "Content-Type", value: "text/plain; charset=utf-8" }],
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
