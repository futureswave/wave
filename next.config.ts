import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The unreleased trait artwork lives outside public/ and is only read by the
  // admin-gated route, so it has to be bundled into that function explicitly.
  outputFileTracingIncludes: {
    "/api/admin/traits/[...path]": ["./private/traits/**/*"],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // Nobody else may frame the site: blocks clickjacking and fake "mint" wrappers.
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      // The roadmap page was renamed to /vision. Keep old links working.
      { source: "/roadmap", destination: "/vision", permanent: true },
      // V2 information architecture: the standalone lore and gallery pages were
      // folded into /universe and /collection.
      { source: "/story", destination: "/universe", permanent: true },
      { source: "/gallery", destination: "/collection", permanent: true },
      // V3: Origins and the Collective were folded into /universe.
      { source: "/origins", destination: "/universe#origins", permanent: true },
      { source: "/origins/:slug", destination: "/universe#:slug", permanent: true },
      { source: "/collective", destination: "/universe#collective", permanent: true },
    ];
  },
};

export default nextConfig;
