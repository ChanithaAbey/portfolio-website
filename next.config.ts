import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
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
      // The Oracle's brain (content/brain.md) as text, for its system prompt (lib/oracle/prompt.ts).
      "*.md": { type: "text" },
    },
  },
};

// `pnpm dev:oracle`: the dev server with the real AI behind the chat, through the
// Cloudflare account signed in with `pnpm wrangler login`. Plain `pnpm dev` stays offline.
if (process.env.npm_lifecycle_event === "dev:oracle") {
  initOpenNextCloudflareForDev().catch((error) => {
    console.error("oracle: no connection to Cloudflare, so the chat will not answer. Run `pnpm wrangler login` and start again.", error);
  });
}

export default nextConfig;
