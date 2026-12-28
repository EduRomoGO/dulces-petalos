import type { NextConfig } from "next";

const securityHeaders = [
  // Another site cannot show the shop inside a frame.
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Content-Type-Options", value: "nosniff" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  headers: () =>
    Promise.resolve([{ source: "/:path*", headers: securityHeaders }]),
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"] },
    },
  },
};

export default nextConfig;
