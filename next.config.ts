import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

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

// `pnpm dev`: the real AI behind the chat, through the Cloudflare account signed in
// with `pnpm wrangler login`. Without that sign-in the site still runs, and the chat
// says it cannot answer. `next build` and `next start` never connect.
export default function config(phase: string): NextConfig {
  if (phase === PHASE_DEVELOPMENT_SERVER) {
    initOpenNextCloudflareForDev().catch((error) => {
      console.error("oracle: no connection to Cloudflare, so the chat will not answer. Run `pnpm wrangler login` and start again.", error);
    });
  }
  return nextConfig;
}
