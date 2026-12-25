import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  turbopack: {
    root: path.resolve(__dirname),
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "(?:(?:www\\.)?giks\\.net|www\\.dinizio\\.net)" }],
        destination: "https://dinizio.net/:path*",
        statusCode: 301,
      },
      {
        source: "/gallery",
        destination: "/blog/a8d5e821-6b2c-4f7f-bb8e-04664cdcf12b",
        statusCode: 301,
      },
    ];
  },
};

export default nextConfig;
