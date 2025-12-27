import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ];
  }
};

export default withSentryConfig(nextConfig, {
  org: "eunsun",
  project: "patterns",
  // Only print logs for uploading source maps in CI
  silent: !process.env.CI,
  // Use a fixed route (recommended)
  tunnelRoute: "/monitoring",
});
