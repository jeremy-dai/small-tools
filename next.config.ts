import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  webpack: (config) => {
    // Prevent pdfjs-dist canvas from being bundled
    config.resolve.alias.canvas = false;
    return config;
  },
};

export default nextConfig;
