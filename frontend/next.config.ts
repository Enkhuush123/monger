import type { NextConfig } from "next";

const rawBackend = (
  process.env.BACKEND_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://127.0.0.1:8000"
).trim();
const resolvedBackendUrl =
  rawBackend.replace(/\/+$/, "").replace(/\/api\/v1$/, "") ||
  "http://127.0.0.1:8000";

const nextConfig: NextConfig = {
  env: {
    RESOLVED_BACKEND_URL: resolvedBackendUrl,
  },
  async rewrites() {
    return [
      {
        source: "/api/v1/:path*",
        destination: `${resolvedBackendUrl}/api/v1/:path*`,
      },
      {
        source: "/uploads/:path*",
        destination: `${resolvedBackendUrl}/uploads/:path*`,
      },
    ];
  },
};

export default nextConfig;
