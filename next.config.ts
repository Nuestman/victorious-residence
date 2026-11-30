import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    serverActions: {
      bodySizeLimit: "2mb",
    },
  },
  async redirects() {
    return [
      {
        source: "/admin/reviews",
        destination: "/admin/bookings",
        permanent: true,
      },
      {
        source: "/admin/reviews/:id",
        destination: "/admin/bookings/:id",
        permanent: true,
      },
      {
        source: "/manager/reviews",
        destination: "/manager/bookings",
        permanent: true,
      },
      {
        source: "/manager/reviews/:id",
        destination: "/manager/bookings/:id",
        permanent: true,
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
