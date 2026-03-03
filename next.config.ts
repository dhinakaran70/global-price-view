import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Revalidate static pages every 6 hours so prices stay fresh
  experimental: {},
  images: {
    unoptimized: false,
  },
  // Ensure proper handling of MongoDB in serverless
  serverExternalPackages: ['mongoose'],
};

export default nextConfig;
