/**
 * Pre-renders the two noise textures (BRIEF 4.5) from their SVG filters to PNG
 * tiles, so the browser never runs an feTurbulence filter at paint time.
 *
 *   pnpm assets:textures
 *
 * Writes public/images/grain.png (fixed overlay) and public/images/paper.png
 * (Day paper veins). Each keeps its alpha; globals.css sets the tile sizes.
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

const GRAIN = `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="220" height="220" filter="url(#n)"/></svg>`;

const PAPER = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><filter id="p"><feTurbulence type="fractalNoise" baseFrequency="0.035 0.012" numOctaves="4" seed="7"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1.4 1.1"/></filter><rect width="300" height="300" filter="url(#p)"/></svg>`;

async function tile(svg: string, file: string, colours: number) {
  const info = await sharp(Buffer.from(svg))
    .png({ palette: true, colours, compressionLevel: 9, effort: 10, dither: 0 })
    .toFile(path.join(OUT, file));
  console.log(`${file}: ${info.width}x${info.height}, ${(info.size / 1024).toFixed(1)} KB`);
}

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

async function main() {
  await tile(GRAIN, "grain.png", 16);
  await tile(PAPER, "paper.png", 16);
  contours();
}

main();
