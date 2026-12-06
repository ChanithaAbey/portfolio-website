/**
 * Writes public/images/art/icarus-soft.webp: della Bella's falling Icarus in
 * the pale blue-white grade (the `icarus` night image), with the cutout's
 * edge faded over a few per cent of its width. The etching was cut from a
 * print with patches of hatched sky around him; a hard edge read as a scrap
 * of paper pasted on the cobalt, a soft one reads as the figure. Used by the
 * footer, where he falls into the sea.
 *
 *   node scripts/make-icarus-soft.mjs
 */
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const src = fileURLToPath(new URL("../public/images/art/icarus-night-2x.webp", import.meta.url));
const out = fileURLToPath(new URL("../public/images/art/icarus-soft.webp", import.meta.url));
const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// Distance to the cutout's edge (in px), to fade the sky hatching that runs up to it.
const inside = new Uint8Array(W * H);
for (let i = 0; i < W * H; i++) inside[i] = data[i * 4 + 3] > 128 ? 1 : 0;
const dist = new Float32Array(W * H).fill(1e9);
for (let i = 0; i < W * H; i++) if (!inside[i]) dist[i] = 0;
// Two-pass chamfer distance transform.
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) {
    const i = y * W + x;
    if (x > 0) dist[i] = Math.min(dist[i], dist[i - 1] + 1);
    if (y > 0) dist[i] = Math.min(dist[i], dist[i - W] + 1);
    if (x > 0 && y > 0) dist[i] = Math.min(dist[i], dist[i - W - 1] + 1.414);
    if (x < W - 1 && y > 0) dist[i] = Math.min(dist[i], dist[i - W + 1] + 1.414);
  }
for (let y = H - 1; y >= 0; y--)
  for (let x = W - 1; x >= 0; x--) {
    const i = y * W + x;
    if (x < W - 1) dist[i] = Math.min(dist[i], dist[i + 1] + 1);
    if (y < H - 1) dist[i] = Math.min(dist[i], dist[i + W] + 1);
    if (x < W - 1 && y < H - 1) dist[i] = Math.min(dist[i], dist[i + W + 1] + 1.414);
    if (x > 0 && y < H - 1) dist[i] = Math.min(dist[i], dist[i + W - 1] + 1.414);
  }

const FADE = Math.round(W * 0.045); // px of edge fade
for (let i = 0; i < W * H; i++) {
  const p = i * 4;
  data[p + 3] = Math.round(data[p + 3] * smooth(0, FADE, dist[i]));
}
const res = await sharp(data, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 82, alphaQuality: 70, effort: 6 }).toFile(out);
console.log(`icarus-soft written: ${W} x ${H}, ${(res.size / 1024).toFixed(0)} KB`);
