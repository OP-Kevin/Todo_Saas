import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  // Turbopack must resolve `next` from this app's node_modules (not a parent folder).
  turbopack: {
    root: path.resolve(__dirname),
  },
};

export default nextConfig;
