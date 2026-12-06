/**
 * Build-time textures, so the browser never runs a filter or a noise loop.
 *
 *   pnpm assets:textures [grain] [clouds] [contours]   (no argument: all three)
 *
 * grain     public/images/textures/grain.png: the site-wide moving grain
 *           (BRIEF-v2.1 1A). Six 256 px tiles of one-pixel monochrome specks in
 *           a 3 x 2 sprite. Specks are black or white on transparent, so the
 *           same layer reads alike on paper, blue and black (overlay and
 *           soft-light vanish on white and on black). globals.css jumps the
 *           layer between offsets with steps(), about 16 times a second.
 *
 * clouds    public/images/clouds/bank-{1,2,3}-{day,night}.{avif,webp}: the
 *           hero's low cloud bank (BRIEF-v2.1 1.3, 1.4), drawn procedurally
 *           (soft metaball puffs, domain-warped with fbm noise, lit from above)
 *           so the edges are always clean. Three depths, back to front.
 *
 * Also writes public/images/textures/contours.svg: the field of fine wavy
 * contour lines behind everything (BRIEF-v2 2.1), like a fingerprint or a
 * topographic map. It is the isolines of a smooth periodic noise field, so the
 * tile repeats without a seam and can drift forever.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const OUT = path.join(process.cwd(), "public", "images");

// ---------------------------------------------------------------- contour field

const T = 1200; // tile size in CSS px
const N = 300; // samples per side (4 px cells)

/** Seeded PRNG (mulberry32), so the field is the same on every run. */
function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A sum of plane waves with integer frequencies: smooth, and periodic on the tile. */
function field(): Float64Array {
  const rand = rng(1907);
  const waves: { m: number; n: number; a: number; p: number }[] = [];
  for (let m = -4; m <= 4; m++)
    for (let n = 0; n <= 4; n++) {
      if (n === 0 && m <= 0) continue;
      const k = Math.hypot(m, n);
      waves.push({ m, n, a: (0.6 + rand() * 0.8) / Math.pow(k, 1.35), p: rand() * Math.PI * 2 });
    }
  const f = new Float64Array(N * N);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      let v = 0;
      for (const w of waves) v += w.a * Math.sin((2 * Math.PI * (w.m * x + w.n * y)) / N + w.p);
      f[y * N + x] = v;
    }
  return f;
}

type P = [number, number];

/** Marching squares on the torus: isolines of `f` at `level`, chained into polylines. */
function isolines(f: Float64Array, level: number): P[][] {
  const at = (x: number, y: number) => f[((y + N) % N) * N + ((x + N) % N)];
  // Edge ids: horizontal edge from (x,y) to (x+1,y) is 2*(y*N+x); vertical (x,y)-(x,y+1) is +1.
  const pt = new Map<number, P>();
  const adj = new Map<number, number[]>();
  const link = (a: number, b: number) => {
    (adj.get(a) ?? adj.set(a, []).get(a)!).push(b);
    (adj.get(b) ?? adj.set(b, []).get(b)!).push(a);
  };
  const hEdge = (x: number, y: number) => {
    const id = 2 * (((y + N) % N) * N + ((x + N) % N));
    if (!pt.has(id)) {
      const a = at(x, y), b = at(x + 1, y);
      pt.set(id, [x + (level - a) / (b - a), y]);
    }
    return id;
  };
  const vEdge = (x: number, y: number) => {
    const id = 2 * (((y + N) % N) * N + ((x + N) % N)) + 1;
    if (!pt.has(id)) {
      const a = at(x, y), b = at(x, y + 1);
      pt.set(id, [x, y + (level - a) / (b - a)]);
    }
    return id;
  };
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const tl = at(x, y) > level ? 1 : 0, tr = at(x + 1, y) > level ? 1 : 0;
      const br = at(x + 1, y + 1) > level ? 1 : 0, bl = at(x, y + 1) > level ? 1 : 0;
      const c = (tl << 3) | (tr << 2) | (br << 1) | bl;
      if (c === 0 || c === 15) continue;
      const T_ = () => hEdge(x, y), B = () => hEdge(x, y + 1), L = () => vEdge(x, y), R = () => vEdge(x + 1, y);
      switch (c) {
        case 1: case 14: link(L(), B()); break;
        case 2: case 13: link(B(), R()); break;
        case 3: case 12: link(L(), R()); break;
        case 4: case 11: link(T_(), R()); break;
        case 6: case 9: link(T_(), B()); break;
        case 7: case 8: link(T_(), L()); break;
        case 5: link(T_(), L()); link(B(), R()); break;
        case 10: link(T_(), R()); link(B(), L()); break;
      }
    }
  // Walk each chain. Points keep their own (wrapped) position; drawing breaks where a line wraps.
  const seen = new Set<number>();
  const lines: P[][] = [];
  for (const start of adj.keys()) {
    if (seen.has(start)) continue;
    // Start from an end if there is one (open chains do not exist on a torus, but be safe).
    const chain: number[] = [start];
    seen.add(start);
    let cur = start;
    for (;;) {
      const next = (adj.get(cur) ?? []).find((n) => !seen.has(n));
      if (next === undefined) break;
      seen.add(next);
      chain.push(next);
      cur = next;
    }
    if (chain.length > 2) {
      chain.push(start);
      lines.push(chain.map((id) => pt.get(id)!));
    }
  }
  return lines;
}

function simplify(pts: P[], eps: number): P[] {
  if (pts.length < 3) return pts;
  const [a, b] = [pts[0], pts[pts.length - 1]];
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  let idx = -1, dmax = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const d = len ? Math.abs(dy * pts[i][0] - dx * pts[i][1] + b[0] * a[1] - b[1] * a[0]) / len : Math.hypot(pts[i][0] - a[0], pts[i][1] - a[1]);
    if (d > dmax) {
      dmax = d;
      idx = i;
    }
  }
  if (dmax <= eps) return [a, b];
  return [...simplify(pts.slice(0, idx + 1), eps).slice(0, -1), ...simplify(pts.slice(idx), eps)];
}

function contours() {
  const f = field();
  let lo = Infinity, hi = -Infinity;
  for (const v of f) {
    lo = Math.min(lo, v);
    hi = Math.max(hi, v);
  }
  const k = T / N;
  const levels = 60;
  let d = "";
  for (let i = 1; i < levels; i++) {
    const level = lo + ((hi - lo) * i) / levels;
    for (const line of isolines(f, level)) {
      // Unwrap: keep the line continuous where it crosses the tile edge...
      const un: P[] = [];
      let ox = 0, oy = 0;
      line.forEach((p, j) => {
        const q = line[j - 1];
        if (q) {
          if (p[0] - q[0] > N / 2) ox -= N;
          else if (q[0] - p[0] > N / 2) ox += N;
          if (p[1] - q[1] > N / 2) oy -= N;
          else if (q[1] - p[1] > N / 2) oy += N;
        }
        un.push([(p[0] + ox) * k, (p[1] + oy) * k]);
      });
      const sline = simplify(un, 0.6);
      // ...then draw a shifted copy wherever it reaches past an edge, so the tile has no seam.
      const xs = sline.map((p) => p[0]), ys = sline.map((p) => p[1]);
      const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
      for (const dx of [-T, 0, T])
        for (const dy of [-T, 0, T]) {
          if (x1 + dx < 0 || x0 + dx > T || y1 + dy < 0 || y0 + dy > T) continue;
          // Keep only the runs inside the tile (plus one point either side), so long lines are not stored nine times.
          const inside = (q: P) => q[0] + dx >= -2 && q[0] + dx <= T + 2 && q[1] + dy >= -2 && q[1] + dy <= T + 2;
          let run: P[] = [];
          const flush = () => {
            if (run.length > 1) d += "M" + run.map(([x, y]) => `${Math.round((x + dx) * 2) / 2} ${Math.round((y + dy) * 2) / 2}`).join("L");
            run = [];
          };
          sline.forEach((q, j) => {
            const keep = inside(q) || (sline[j - 1] && inside(sline[j - 1])) || (sline[j + 1] && inside(sline[j + 1]));
            if (keep) run.push(q);
            else flush();
          });
          flush();
        }
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${T}" height="${T}" viewBox="0 0 ${T} ${T}"><path d="${d}" fill="none" stroke="#000" stroke-width="1"/></svg>\n`;
  const out = path.join(OUT, "textures", "contours.svg");
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, svg);
  console.log(`textures/contours.svg: ${(svg.length / 1024).toFixed(0)} KB`);
}

// ---------------------------------------------------------------- grain sprite

const GRAIN_TILE = 256;

async function grain() {
  const cols = 3, rows = 2, W = GRAIN_TILE * cols, H = GRAIN_TILE * rows;
  const rand = rng(424242);
  const px = Buffer.alloc(W * H * 4);
  for (let i = 0; i < W * H; i++) {
    // Roughly Gaussian (sum of three uniforms), cut into three levels: about a
    // fifth of the pixels go dark, a fifth go light, the rest stay clear.
    const g = (rand() + rand() + rand() - 1.5) / 0.5;
    const o = i * 4;
    if (g < -0.84 || g > 0.84) {
      px.fill(g < 0 ? 0 : 255, o, o + 3);
      px[o + 3] = 255;
    }
  }
  const out = path.join(OUT, "textures", "grain.png");
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const info = await sharp(px, { raw: { width: W, height: H, channels: 4 } })
    .png({ palette: true, colours: 3, compressionLevel: 9, effort: 10, dither: 0 })
    .toFile(out);
  console.log(`textures/grain.png: ${W}x${H}, ${(info.size / 1024).toFixed(1)} KB`);
}

// ---------------------------------------------------------------- cloud bank

/** Smooth value noise on a hashed lattice, and its fractal sum. */
function noise2(seed: number) {
  const hash = (x: number, y: number) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 982451653);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const n = (x: number, y: number) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  return (x: number, y: number, oct = 5) => {
    let s = 0, amp = 0.5, f = 1, norm = 0;
    for (let i = 0; i < oct; i++) {
      s += amp * n(x * f, y * f);
      norm += amp;
      amp *= 0.5;
      f *= 2.03;
    }
    return s / norm;
  };
}

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

type Rgb = [number, number, number];
const rgbHex = (h: string): Rgb => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as Rgb;

/** Palette per theme: lit tops, mid body, shadowed undersides (toned to the sky). */
const CLOUD_TONES: Record<"day" | "night", [Rgb, Rgb, Rgb]> = {
  day: [rgbHex("#ffffff"), rgbHex("#e9edf8"), rgbHex("#b3bfe2")],
  night: [rgbHex("#a3b2ee"), rgbHex("#5567b8"), rgbHex("#28337a")],
};

type Bank = { seed: number; puffs: number; rMin: number; rMax: number; base: number; lift: number };
// Back to front: smaller, flatter puffs far off; big billows close by.
const BANKS: Bank[] = [
  { seed: 11, puffs: 30, rMin: 0.1, rMax: 0.2, base: 0.62, lift: 0.22 },
  { seed: 23, puffs: 22, rMin: 0.14, rMax: 0.27, base: 0.6, lift: 0.26 },
  { seed: 37, puffs: 15, rMin: 0.2, rMax: 0.36, base: 0.6, lift: 0.28 },
];

async function cloudBank(b: Bank, index: number) {
  const W = 2400, H = 640;
  const rand = rng(b.seed);
  const warp = noise2(b.seed + 1), detail = noise2(b.seed + 2), edge = noise2(b.seed + 3);
  const puffs = Array.from({ length: b.puffs }, (_, i) => {
    const r = (b.rMin + rand() * (b.rMax - b.rMin)) * H;
    return { x: ((i + 0.15 + rand() * 0.7) / b.puffs) * W * 1.08 - W * 0.04, y: H * (b.base - rand() * b.lift) + r * 0.35, r };
  });
  // Density: soft union of puffs over a solid base, coordinates warped by fbm
  // so the outline billows instead of tracing circles.
  const density = (x: number, y: number) => {
    const wx = x + (warp(x / 260, y / 260, 4) - 0.5) * 150;
    const wy = y + (warp(x / 260 + 9.1, y / 260 + 3.7, 4) - 0.5) * 110;
    let s = smooth(H * (b.base - 0.12), H * (b.base + 0.14), wy) * 1.2;
    for (const p of puffs) {
      const dx = wx - p.x;
      if (Math.abs(dx) > p.r * 2.2) continue;
      const dy = (wy - p.y) * 1.25; // a little flatter than round
      s += Math.exp(-(dx * dx + dy * dy) / (p.r * p.r) * 1.6);
    }
    return s;
  };
  const tones = { day: Buffer.alloc(W * H * 4), night: Buffer.alloc(W * H * 4) };
  const lift = 18; // px: how far "above" to sample for the light
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const d = density(x, y);
      const e = (edge(x / 38, y / 38, 3) - 0.5) * 0.28; // fine, soft tatters at the edge
      const a = smooth(0.42, 0.78, d + e);
      const o = (y * W + x) * 4;
      if (a <= 0.002) continue;
      // Light from above: denser than the point above means facing up, so lit.
      const up = density(x - lift * 0.4, y - lift);
      let lit = 0.58 + (d - up) * 1.5;
      lit += (detail(x / 90, y / 90, 4) - 0.5) * 0.24; // billow texture inside the body
      lit -= smooth(H * 0.55, H, y) * 0.35; // undersides deeper
      lit = Math.min(1, Math.max(0, lit));
      for (const t of ["day", "night"] as const) {
        const [hi, mid, lo] = CLOUD_TONES[t];
        const c = lit > 0.5 ? mix(mid, hi, (lit - 0.5) * 2) : mix(lo, mid, lit * 2);
        const buf = tones[t];
        buf[o] = c[0];
        buf[o + 1] = c[1];
        buf[o + 2] = c[2];
        buf[o + 3] = Math.round(a * 255);
      }
    }
  const dir = path.join(OUT, "clouds");
  fs.mkdirSync(dir, { recursive: true });
  for (const t of ["day", "night"] as const) {
    const img = sharp(tones[t], { raw: { width: W, height: H, channels: 4 } });
    const name = `bank-${index + 1}-${t}`;
    const w = await img.clone().webp({ quality: 78, alphaQuality: 80, effort: 6 }).toFile(path.join(dir, `${name}.webp`));
    const v = await img.clone().avif({ quality: 55, effort: 6 }).toFile(path.join(dir, `${name}.avif`));
    console.log(`clouds/${name}: webp ${(w.size / 1024).toFixed(0)} KB, avif ${(v.size / 1024).toFixed(0)} KB`);
  }
}

function mix(a: Rgb, b: Rgb, t: number): Rgb {
  return [0, 1, 2].map((i) => Math.round(a[i] + (b[i] - a[i]) * t)) as Rgb;
}

async function main() {
  const only = process.argv.slice(2);
  const want = (k: string) => !only.length || only.includes(k);
  if (want("grain")) await grain();
  if (want("clouds")) for (const [i, b] of BANKS.entries()) await cloudBank(b, i);
  if (want("contours")) contours();
}

main();
