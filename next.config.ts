import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://72.60.125.207/api/v1/:path*',
      },
    ]
  },
};

export default nextConfig;
