import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Build-time font tools for the OG image; the Emscripten WOFF2 decoder must not be bundled.
  serverExternalPackages: ["wawoff2", "opentype.js"],
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 85],
    deviceSizes: [480, 640, 828, 1080, 1280, 1600, 2048],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
      // The case studies as text, for the Oracle (lib/oracle/facts.ts). Their pages read the files themselves.
      "*.mdx": { type: "text" },
    },
  },
};

export default nextConfig;
