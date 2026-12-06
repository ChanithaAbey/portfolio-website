/**
 * Writes the labyrinth's textures (BRIEF-v2 section 8) to public/textures/:
 *
 *   lab-wall.webp            one 3 m x 4.5 m wall panel: veined marble ashlar,
 *                            a meander frieze along the top, a darker plinth,
 *                            and the light baked in (darker towards the floor)
 *   lab-wall-inscribed.webp  the same panel with a carved inscription
 *   lab-floor.webp           one 3 m x 3 m floor cell: four worn flagstones
 *
 * Procedural and deterministic, so nothing is downloaded and every run writes
 * the same files. Greyscale: the scene tints them (warm marble by day, cobalt
 * at night). Each texture tiles left to right.
 *
 *   node scripts/make-labyrinth-textures.mjs
 */
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { meanderPath } from "./meander-path.mjs";

const OUT = new URL("../public/textures/", import.meta.url);
mkdirSync(OUT, { recursive: true });

/* Periodic value noise: lattice indices wrap, so the result tiles. */
function hash(x, y, seed) {
  let h = (x * 374761393 + y * 668265263 + seed * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
const fade = (t) => t * t * (3 - 2 * t);
function noise(x, y, px, py, seed) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = fade(x - xi);
  const yf = fade(y - yi);
  const w = (i) => ((i % px) + px) % px;
  const v = (i) => ((i % py) + py) % py;
  const a = hash(w(xi), v(yi), seed);
  const b = hash(w(xi + 1), v(yi), seed);
  const c = hash(w(xi), v(yi + 1), seed);
  const d = hash(w(xi + 1), v(yi + 1), seed);
  return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
}
/** Fractal noise over a W x H image, tiling in x (and in y if `tileY`). */
function fbm(x, y, W, H, cells, seed, oct = 5) {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  for (let o = 0; o < oct; o++) {
    const f = cells * 2 ** o;
    sum += amp * noise((x / W) * f, (y / H) * f * (H / W), f, Math.max(1, Math.round(f * (H / W))), seed + o * 17);
    norm += amp;
    amp *= 0.5;
  }
  return sum / norm;
}

function wallPixels(W, H, seed) {
  const px = new Uint8Array(W * H);
  const frieze = [Math.round(H * 0.03), Math.round(H * 0.13)];
  const plinth = Math.round(H * 0.91);
  const courses = [Math.round(H * 0.4), Math.round(H * 0.66)];
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const n = fbm(x, y, W, H, 4, seed);
      // Two vein systems: a strong diagonal one and a faint cross one.
      const s1 = Math.sin(2 * Math.PI * (x / W) * 2 + y / 70 + 7 * fbm(x, y, W, H, 3, seed + 5, 4));
      const s2 = Math.sin(2 * Math.PI * (x / W) * 3 - y / 45 + 9 * fbm(x, y, W, H, 5, seed + 9, 4));
      const vein = Math.pow(1 - Math.abs(s1), 26) * 0.17 + Math.pow(1 - Math.abs(s2), 40) * 0.08;
      let v = 0.83 + (n - 0.5) * 0.12 - vein;
      // Mouldings: a lighter frieze band between fillets, a darker plinth.
      if (y < frieze[0]) v = 0.9 + (n - 0.5) * 0.05;
      else if (y < frieze[1]) v = 0.86 + (n - 0.5) * 0.06;
      else if (y >= plinth) v = 0.66 + (n - 0.5) * 0.1 - vein * 0.5;
      // Joints: the block edges, the fillet lines and two courses.
      const edge = x === 0 || x === W - 1;
      const line = [frieze[0], frieze[1], frieze[1] + 6, plinth, ...courses].some((ly) => y === ly || y === ly + 1);
      if (edge || line) v *= 0.62;
      // Baked light: brighter high up, darker towards the floor.
      v *= 1.04 - 0.3 * Math.pow(y / H, 1.6);
      px[y * W + x] = Math.max(0, Math.min(255, Math.round(v * 255)));
    }
  }
  return { px, band: frieze };
}

async function wall(name, W, H, seed, inscription) {
  const { px, band } = wallPixels(W, H, seed);
  // The meander: seven periods across the panel, so it runs on from panel to panel.
  const periods = 7;
  const unit = W / (periods * 10);
  const top = band[0] + Math.round(((band[1] - band[0]) - unit * 8) / 2);
  const d = meanderPath(periods, unit, 0, top);
  const text = inscription
    ? inscription
        .map((line, i) => {
          const y = H * 0.5 + i * 46;
          // Carved: a dark cut with a pale lower lip.
          return `<text x="${W / 2}" y="${y + 1.5}" fill="#ffffff" fill-opacity="0.55" ${FONT}>${line}</text><text x="${W / 2}" y="${y}" fill="#222222" fill-opacity="0.62" ${FONT}>${line}</text>`;
        })
        .join("")
    : "";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><path d="${d}" fill="none" stroke="#333" stroke-opacity="0.58" stroke-width="${(unit * 0.95).toFixed(2)}" stroke-linecap="square"/>${text}</svg>`;
  await sharp(Buffer.from(px), { raw: { width: W, height: H, channels: 1 } })
    .composite([{ input: Buffer.from(svg) }])
    .greyscale()
    .webp({ quality: 80 })
    .toFile(fileURLToPath(new URL(name, OUT)));
}
const FONT = `font-family="Times New Roman, Georgia, serif" font-size="34" letter-spacing="7" text-anchor="middle"`;

async function floor(name, W, seed) {
  const px = new Uint8Array(W * W);
  const half = W / 2;
  for (let y = 0; y < W; y++) {
    for (let x = 0; x < W; x++) {
      const n = fbm(x, y, W, W, 6, seed);
      const slab = Math.floor(x / half) + 2 * Math.floor(y / half);
      const tone = 0.5 + hash(slab, 3, seed) * 0.08;
      const grit = fbm(x, y, W, W, 48, seed + 3, 3);
      let v = tone + (n - 0.5) * 0.16 + (grit - 0.5) * 0.1 + (hash(x, y, seed) - 0.5) * 0.05;
      // Worn edges: each slab darkens a little towards its joints.
      const ex = Math.min(x % half, half - 1 - (x % half));
      const ey = Math.min(y % half, half - 1 - (y % half));
      const e = Math.min(ex, ey);
      if (e < 2) v *= 0.45;
      else if (e < 10) v *= 0.86 + e * 0.014;
      px[y * W + x] = Math.max(0, Math.min(255, Math.round(v * 255)));
    }
  }
  await sharp(Buffer.from(px), { raw: { width: W, height: W, channels: 1 } })
    .webp({ quality: 78 })
    .toFile(fileURLToPath(new URL(name, OUT)));
}

await wall("lab-wall.webp", 512, 768, 11, null);
// "Daedalus made it": the maker's mark on his own labyrinth.
await wall("lab-wall-inscribed.webp", 512, 768, 23, ["ΔΑΙΔΑΛΟΣ", "ΕΠΟΙΗΣΕΝ"]);
await floor("lab-floor.webp", 512, 5);
console.log("labyrinth textures written to public/textures/");
