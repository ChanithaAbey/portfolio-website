/**
 * Flat fallbacks for the 3D statues (BRIEF-v2.1 section 6). Development only.
 *
 *   node scripts/render-3d-posters.mjs [port]     (with `pnpm dev` running)
 *
 * Screenshots each model on /dev/statue at its starting pose, in each look, on
 * a transparent page, and writes the same files process-images.ts makes for a
 * statue (AVIF and WebP, 1x and 2x) plus a manifest entry. The page shows this
 * image until the model has loaded, and keeps it on phones, under reduced
 * motion and without WebGL, so the swap to 3D is the same statue in the same light.
 */
import fs from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";
import sharp from "sharp";

// Keep in step with the pose and box in components/sections/AthenaStage.tsx.
export const POSTERS = [
  { key: "athena-scan", model: "athena", yaw: -16, w: 420, h: 764, alt: "Marble statue of Athena in a crested helmet, holding a spear, a serpent at her feet." },
];

const port = process.argv[2] ?? "3000";
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1")), "..");
const OUT = path.join(ROOT, "public", "images", "art");
const MANIFEST = path.join(ROOT, "content", "assets.manifest.json");

const browser = await chromium.launch();
const manifest = JSON.parse(fs.readFileSync(MANIFEST, "utf8"));
for (const p of POSTERS) {
  const entry = { key: p.key, kind: "statue", alt: p.alt, day: {}, night: {}, width: p.w, height: p.h };
  for (const look of ["day", "night"]) {
    const page = await browser.newPage({ viewport: { width: p.w + 40, height: p.h + 40 }, deviceScaleFactor: 2 });
    await page.goto(`http://localhost:${port}/dev/statue?model=${p.model}&look=${look}&yaw=${p.yaw}&w=${p.w}&h=${p.h}`, { waitUntil: "networkidle" });
    await page.waitForSelector("#statue[data-ready]", { timeout: 60000 });
    await page.waitForTimeout(400);
    const png = await page.locator("#statue").screenshot({ omitBackground: true });
    await page.close();
    for (const [tag, scale] of [["2x", 1], ["1x", 0.5]]) {
      const base = path.join(OUT, `${p.key}-${look}-${tag}`);
      const img = sharp(png).resize(Math.round(p.w * 2 * scale));
      await img.clone().webp({ quality: 82, alphaQuality: 90, effort: 5 }).toFile(`${base}.webp`);
      await img.clone().avif({ quality: 58, effort: 5 }).toFile(`${base}.avif`);
      entry[look][tag] = `images/art/${p.key}-${look}-${tag}`;
    }
    console.log(`${p.key} ${look}`);
  }
  manifest.assets[p.key] = entry;
}
await browser.close();
fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");
