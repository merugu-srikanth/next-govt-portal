import type { NextConfig } from "next";

const API_URL = (process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  // A page opened in the last 3 minutes opens again at once, without asking the server
  experimental: { staleTimes: { dynamic: 180 } },
  // www.govtcareeralerts.com → govtcareeralerts.com (one address for Google and AdSense).
  async redirects() {
    return [
      // Removed pages: their old addresses point to a live page instead of a 404
      { source: "/team", destination: "/about", permanent: true },
      { source: "/login", destination: "/job-alerts", permanent: true },
      { source: "/jobs-by-qualification/12th102", destination: "/jobs-by-qualification/12th-pass", permanent: true },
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
