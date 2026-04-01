import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Transpile workspace packages so Next.js can resolve them
  transpilePackages: ["@operatoros/ui", "@operatoros/types"],
};

export default nextConfig;
