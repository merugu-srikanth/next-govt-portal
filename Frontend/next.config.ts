import type { NextConfig } from "next";

const API_URL = (process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  // www.govtcareeralerts.com → govtcareeralerts.com (one address for Google and AdSense).
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.govtcareeralerts.com" }],
        destination: "https://govtcareeralerts.com/:path*",
        permanent: true,
      },
    ];
  },
  // Images uploaded in the admin panel are stored by the API (paths like /uploads/<file>).
  async rewrites() {
    return API_URL ? [{ source: "/uploads/:path*", destination: `${API_URL}/uploads/:path*` }] : [];
  },
};

export default nextConfig;
