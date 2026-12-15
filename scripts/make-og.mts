/**
 * The site's share card (WhatsApp, LinkedIn, iMessage, Slack), drawn once.
 *
 *   pnpm assets:og              writes public/og/chanitha-abeygunawardena-v2.jpg
 *   pnpm assets:og --preview    also writes the full card, the centred 630 px
 *                               square (WhatsApp's crop) and a 400 px chat view
 *                               to review/og/
 *
 * Satori draws the card as PNG; with the portrait and the contour field that is
 * well over 300 KB, past where WhatsApp drops the large preview. As a JPEG it is
 * a fraction of that. Run with the react-server condition (lib/og is server-only).
 *
 * The file name carries a version: WhatsApp, LinkedIn and Google cache a share
 * image by its URL for weeks, so a redesigned card gets a new name (and
 * lib/seo.ts the new URL) rather than replacing the old file.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { ImageResponse } from "next/og";
import { createElement } from "react";
import { SiteOgCard, siteCardFonts } from "../lib/og";

const ROOT = process.cwd();
const CARD = "chanitha-abeygunawardena-v2.jpg";
const OUT = path.join(ROOT, "public", "og", CARD);
const preview = process.argv.includes("--preview");

const { display, fonts } = await siteCardFonts();
const portrait = fs.readFileSync(path.join(ROOT, "public", "images", "generated", "photos", "portrait.jpg"));
const src = `data:image/jpeg;base64,${portrait.toString("base64")}`;

const res = new ImageResponse(createElement(SiteOgCard, { display, portrait: src }), { width: 1200, height: 630, fonts });
const png = Buffer.from(await res.arrayBuffer());
// 4:4:4 keeps the marble lettering's edges clean on black.
const jpg = await sharp(png).jpeg({ quality: 86, chromaSubsampling: "4:4:4", mozjpeg: true }).toBuffer();
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, jpg);
console.log(`og/${CARD}: ${(jpg.length / 1024).toFixed(0)} KB`);

if (preview) {
  const dir = path.join(ROOT, "review", "og");
  fs.mkdirSync(dir, { recursive: true });
  await sharp(jpg).png().toFile(path.join(dir, "full.png"));
  await sharp(jpg).extract({ left: 285, top: 0, width: 630, height: 630 }).png().toFile(path.join(dir, "square.png"));
  await sharp(jpg).resize(400).png().toFile(path.join(dir, "chat-400.png"));
}
