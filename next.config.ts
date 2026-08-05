import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  async rewrites() {
    return [{ source: "/deck", destination: "/deck/index.html" }];
  },
};

export default nextConfig;
