/**
 * Writes public/images/art/forge-soft-ink.webp: Cornelis Bos's Forge of Vulcan
 * (the `forge` engraving mask) with its edges faded out by an elliptical
 * falloff, baked into the alpha. Skills shows it faint behind the bench; with
 * the fade in the file, the page needs one mask instead of two nested ones,
 * which cost a long first raster on the GPU.
 *
 *   node scripts/make-forge-soft.mjs
 */
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const src = fileURLToPath(new URL("../public/images/art/forge-ink-2x.webp", import.meta.url));
const out = fileURLToPath(new URL("../public/images/art/forge-soft-ink.webp", import.meta.url));
const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const dx = (x / W - 0.5) / 0.5;
    const dy = (y / H - 0.5) / 0.5;
    const r = Math.sqrt(dx * dx + dy * dy);
    const k = 1 - smooth(0.55, 1, r);
    const i = (y * W + x) * 4;
    data[i] = 255;
    data[i + 1] = 255;
    data[i + 2] = 255;
    data[i + 3] = Math.round(data[i + 3] * k);
  }
}
const res = await sharp(data, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 80, alphaQuality: 60, effort: 6 }).toFile(out);
console.log(`forge-soft written: ${W} x ${H}, ${(res.size / 1024).toFixed(0)} KB`);
