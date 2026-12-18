import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep dynamically generated vehicle titles and share tags in <head>,
  // including on a cold stock request. The advert also needs this same record.
  htmlLimitedBots: /.*/,
  async redirects() {
    return [
      {
        source: "/services/sell-car",
        destination: "/sell-your-car",
        permanent: true,
      },
    ];
  },
  images: {
    unoptimized: true,
    qualities: [75, 90, 95, 100],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "acdn.uk",
      },
      {
        protocol: "https",
        hostname: "*.atcdn.co.uk",
      },
    ],
  },
};

export default nextConfig;
