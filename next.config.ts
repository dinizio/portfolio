import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  turbopack: {
    root: path.resolve(__dirname),
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/**",
      },
    ],
  },
  async redirects() {
    return [
      {
        source: "/gallery",
        destination: "/blog/a8d5e821-6b2c-4f7f-bb8e-04664cdcf12b",
        statusCode: 301,
      },
    ];
  },
};

export default nextConfig;
