/**
 * Writes public/images/textures/door-grain.webp: the grain of the labyrinth's
 * wooden doors, drawn like an engraving in the contour field's line language.
 *
 * Each plank's grain is the set of contour lines of a field: nested, very tall
 * ellipses give the "cathedral" arches of flat-sawn wood, which straighten
 * into parallel grain towards the plank's edges and the tile's top and bottom,
 * and knots add their own rings. Lines are drawn at an even width wherever
 * they run. The tile (three planks) repeats seamlessly; the CSS uses it as a
 * mask, so the doors take their colours from the theme.
 *
 *   node scripts/make-door-grain.mjs
 */
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const SCALE = 2; // drawn at 2x for sharp lines on high-density screens
const PLANK = 180;
const PLANKS = 3;
const W = PLANK * PLANKS * SCALE;
const H = 1080 * SCALE;
const SPACING = 11 * SCALE; // distance between grain lines
const LINE = 0.62 * SCALE; // half the line width

let seed = 11;
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const range = (a, b) => a + (b - a) * rnd();

const planks = Array.from({ length: PLANKS }, (_, i) => ({
  left: i * PLANK * SCALE,
  cx: (i + range(0.35, 0.65)) * PLANK * SCALE,
  apex: range(0.25, 0.7) * H,
  // How tall the arches are: smaller is taller.
  b: range(0.035, 0.07),
  phase: range(0, 6.28),
  knots: Array.from({ length: rnd() < 0.6 ? 1 : 2 }, () => ({
    x: (i + range(0.2, 0.8)) * PLANK * SCALE,
    y: range(0.15, 0.85) * H,
    r: range(10, 17) * SCALE,
  })),
}));

/** The grain field of one plank; periodic in y with period H. */
function field(p, x, y) {
  // Arches fade out towards the tile's top and bottom, where the grain runs straight, so it tiles.
  const t = Math.sin((Math.PI * y) / H) ** 2;
  const dy = (y - p.apex) * t;
  let v = Math.sqrt((x - p.cx) ** 2 + p.b * dy * dy);
  // A slow sway, so the lines are never ruled.
  v += 5 * SCALE * Math.sin((2 * Math.PI * y) / H + p.phase) + 2 * SCALE * Math.sin((6 * Math.PI * y) / H + p.phase * 2);
  for (const k of p.knots) {
    const d2 = ((x - k.x) ** 2 + ((y - k.y) / 1.8) ** 2) / (k.r * k.r);
    v += SPACING * 2.6 * Math.exp(-d2);
  }
  return v;
}

const alpha = Buffer.alloc(W * H);
for (const p of planks) {
  const x1 = p.left + PLANK * SCALE;
  for (let y = 0; y < H; y++) {
    for (let x = p.left; x < x1; x++) {
      const v = field(p, x, y);
      const gx = field(p, x + 1, y) - v;
      const gy = field(p, x, y + 1) - v;
      const g = Math.hypot(gx, gy) || 1e-6;
      // Distance in pixels to the nearest contour line.
      const m = v / SPACING;
      const d = (Math.abs(m - Math.round(m)) * SPACING) / g;
      let a = Math.max(0, Math.min(1, LINE + 0.5 - d));
      // The plank's edges: a clean joint, two pixels clear.
      const edge = Math.min(x - p.left, x1 - 1 - x);
      if (edge < 2 * SCALE) a = 0;
      alpha[y * W + x] = Math.round(a * 255);
    }
  }
}

const rgba = Buffer.alloc(W * H * 4, 255);
for (let i = 0; i < W * H; i++) rgba[i * 4 + 3] = alpha[i];
const out = fileURLToPath(new URL("../public/images/textures/door-grain.webp", import.meta.url));
const info = await sharp(rgba, { raw: { width: W, height: H, channels: 4 } })
  .webp({ quality: 80, alphaQuality: 45, effort: 6 })
  .toFile(out);
console.log(`door grain written (${(info.size / 1024).toFixed(0)} KB)`);
