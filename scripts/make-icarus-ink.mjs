/**
 * Writes two masks of della Bella's falling Icarus for the footer's engraved
 * landscape (the CSS fills them, so he prints in the landscape's own ink):
 *   public/images/art/icarus-ink.webp    the etching's lines: dark lines
 *                                        opaque, the paper clear;
 *   public/images/art/icarus-shape.webp  his silhouette, a little soft, for
 *                                        a knockout in the paper's colour, so
 *                                        the water's lines do not run through him.
 *
 *   node scripts/make-icarus-ink.mjs
 */
import sharp from "sharp";
import { fileURLToPath } from "node:url";

const src = fileURLToPath(new URL("../public/images/art/icarus-day-2x.webp", import.meta.url));
const out = fileURLToPath(new URL("../public/images/art/icarus-ink.webp", import.meta.url));
const outShape = fileURLToPath(new URL("../public/images/art/icarus-shape.webp", import.meta.url));
const W = 300;

const img = sharp(src).resize({ width: W });
const { data, info } = await img.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const px = Buffer.alloc(info.width * info.height * 4);
for (let i = 0; i < info.width * info.height; i++) {
  const r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2], a = data[i * 4 + 3] / 255;
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  // Ink where the etching is dark; a little contrast so the paper drops out.
  const ink = Math.min(1, Math.max(0, (0.88 - lum) / 0.7));
  px[i * 4] = px[i * 4 + 1] = px[i * 4 + 2] = 0;
  px[i * 4 + 3] = Math.round(255 * ink * a);
}
const res = await sharp(px, { raw: { width: info.width, height: info.height, channels: 4 } }).webp({ quality: 90, alphaQuality: 90 }).toFile(out);
// The silhouette: the cutout's own alpha, softened by a pixel or two.
const alpha = await sharp(src).resize({ width: W }).ensureAlpha().extractChannel(3).blur(1.2).raw().toBuffer({ resolveWithObject: true });
const sh = Buffer.alloc(alpha.info.width * alpha.info.height * 4);
for (let i = 0; i < alpha.info.width * alpha.info.height; i++) sh[i * 4 + 3] = alpha.data[i];
const resShape = await sharp(sh, { raw: { width: alpha.info.width, height: alpha.info.height, channels: 4 } }).webp({ quality: 80, alphaQuality: 80 }).toFile(outShape);
console.log(`icarus-shape written: ${resShape.width} x ${resShape.height}, ${(resShape.size / 1024).toFixed(0)} KB`);
console.log(`icarus-ink written: ${res.width} x ${res.height}, ${(res.size / 1024).toFixed(0)} KB`);
