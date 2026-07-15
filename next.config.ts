import type { NextConfig } from "next";
import { securityHeaders } from "./src/lib/security";

const nextConfig: NextConfig = {
  output: "standalone",
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**" },
    ],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders.map((h) => ({ key: h.key, value: h.value })),
      },
    ];
  },
  async redirects() {
    return [
      // /admin/login stays; root path handled by app structure
    ];
  },
};

export default nextConfig;
