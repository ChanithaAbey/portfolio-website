/**
 * Build-time image processing (BRIEF-v2 sections 2.2 and 9). Run after fetch-assets:
 *
 *   pnpm assets:process                 everything
 *   pnpm assets:process art [keys...]   museum art only (optionally just some keys)
 *   pnpm assets:process photos          personal photos only
 *   pnpm assets:process logos           Experience logos (colour and mono mask)
 *   pnpm assets:process portrait        search and social portrait crops
 *
 * Museum art (assets-src/art/{key}.jpg, settings in scripts/asset-picks.json):
 *   statue, artefact  realistic cutout. A colour-model segmentation (seeded from the
 *                     border and from the pick's fg boxes), refined at full size with a
 *                     guided filter, cleaned with a 1 px matte. Greyscale with a gentle
 *                     S-curve and a little grain; Night is a pale blue-white grade.
 *                     Statues keep a soft contact shadow. WebP and AVIF at 1x and 2x.
 *                     The portrait in About is cut out and graded the same way.
 *   engraving         line art whose alpha follows the ink: one mask, tinted black (Day)
 *                     or pale blue (Night) in CSS.
 *   cloud             sky painting → cloud alpha (blue sky removed), greyscale with
 *                     cobalt-tinted shadows.
 *   silhouette        black-figure vase crops → traced SVG paths in
 *                     content/silhouettes.json (flat colour, themed with currentColor).
 * Personal photos (content/photos.ts): muted colour with 6% grain and lifted blacks;
 *   or the cobalt duotone where a photo sets treatment: "duotone".
 *
 * No dither and no ASCII on main art. One dither texture is kept for background use.
 */
import fs from "node:fs";
import path from "node:path";
import sharp, { type Sharp } from "sharp";
import { photos, portrait, portraitCrops } from "../content/photos";

const ROOT = process.cwd();
const PUB = path.join(ROOT, "public");
const SRC = path.join(ROOT, "assets-src", "art");
const OUT_ART = path.join(PUB, "images", "art");
const OUT_PHOTO = path.join(PUB, "images", "generated", "photos");
const OUT_TEX = path.join(PUB, "images", "textures");
const MANIFEST = path.join(ROOT, "content", "assets.manifest.json");
const SILHOUETTES = path.join(ROOT, "content", "silhouettes.json");

type RGB = [number, number, number];
const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const C = {
  marble: hex("#F6F5F1"),
  cobalt: hex("#3752BE"),
  obsidian: hex("#0B0C10"),
  abyss: hex("#0D1330"),
  paleBlue: hex("#C9D8FF"),
};
/** Night grade for statues: shadows sink into cobalt, highlights go blue-white (the reference's left poster). */
// On the tamer cobalt (BRIEF-v2.1 2): deep blue shadows, pale blue-white marble.
const NIGHT_STOPS: [number, RGB][] = [
  [0, hex("#141C4A")],
  [0.3, hex("#2E4296")],
  [0.62, hex("#9AA9E2")],
  [1, hex("#F4F6FF")],
];

type Box = [number, number, number, number];
type Pt = [number, number];
type Seg = {
  /**
   * model: colour model from border (bg) and fg boxes. luma: brighter or darker than the border. density: engravings.
   * matte: the BiRefNet alpha matte from scripts/matte.py (assets-src/mattes/{key}.png), BRIEF-v2.1 section 5.
   */
  method: "model" | "luma" | "density" | "poly" | "matte";
  /** Hand-traced outline in percent of the crop: nothing outside it is kept (and it trains the background model). */
  poly?: Pt[];
  /** Pixels scoring below this are background even where the flood cannot reach them (enclosed gaps). */
  hole?: number;
  /** Hand-traced holes in percent of the crop. */
  cutPoly?: Pt[][];
  /** Foreground seed boxes, as fractions of the cropped image: [left, top, width, height]. */
  fg?: Box[];
  /** Extra background seed boxes. */
  bg?: Box[];
  /** Boxes forced to background after segmentation (rods, labels, neighbouring objects). */
  cut?: Box[];
  /** Boxes forced to foreground. */
  keep?: Box[];
  /** Score threshold, 0..1: background may not flood past it (model, luma) or the density cut-off. */
  t?: number;
  /** The background flood stops at pixels scoring at least this (default 0.55). */
  hi?: number;
  /** Colour step (sum of RGB differences, 0..3) the background flood may cross between ambiguous pixels. */
  tol?: number;
  /** luma: the subject is darker than the background. */
  dark?: boolean;
  /** luma: saturation (max-min channel, 0..1) that also counts as subject, for painted pottery on grey. */
  chroma?: number;
  /** Morphological close and open radii at analysis size. */
  close?: number;
  open?: number;
  /** Keep every component touching an fg box (default) or only the largest. */
  largest?: boolean;
  /**
   * matte: the luminance (0..1) of the plain wall behind the subject. Half-transparent
   * edge pixels, such as loose hair, have that wall taken out of their colour, and the
   * matte keeps its full softness: no pale fringe, and no lost strands.
   */
  unmix?: number;
};
type Figure = { name: string; crop: Box; invert?: boolean; t?: number };
type Pick = {
  key: string;
  /** Source image from the repo root, when it is not assets-src/art/{key}.jpg. */
  file?: string;
  kind: "statue" | "artefact" | "engraving" | "cloud" | "silhouette";
  width?: number;
  crop?: Box;
  seg?: Seg;
  gamma?: number;
  shadow?: boolean;
  /** No clear margin under the figure: its base ends on the image's last row, to stand on a line. */
  flush?: boolean;
  /** Deepens the folds and hollows: how much of the local shadow is added again (0..1). */
  shade?: number;
  /** A fine, slightly mottled stone grain, for marble smoother than the rest. `clear`: a box (the face) that keeps a third of it. */
  stone?: { amount: number; clear?: Box };
  alt: string;
  figures?: Figure[];
  /**
   * Engravings only: the horizontal band [left, right], as fractions of the width, that a
   * phone ever shows. Written as a separate full-resolution crop (`phone` in the manifest).
   */
  phone?: [number, number];
};

// ---------------------------------------------------------------- helpers

function rng(seed: number) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

const sourceOf = (p: Pick) => (p.file ? path.join(ROOT, p.file) : path.join(SRC, `${p.key}.jpg`));

async function loadCropped(file: string, crop?: Box) {
  const img = sharp(file).rotate();
  const m = await img.metadata();
  if (!crop) return sharp(await img.toBuffer());
  const [l, t, w, h] = crop;
  return sharp(
    await img
      .extract({
        left: Math.round(l * m.width!),
        top: Math.round(t * m.height!),
        width: Math.round(Math.min(w, 1 - l) * m.width!),
        height: Math.round(Math.min(h, 1 - t) * m.height!),
      })
      .toBuffer(),
  );
}

type Raw = { data: Float32Array; w: number; h: number; ch: number };
async function raw(img: Sharp, w?: number, h?: number): Promise<Raw> {
  const p = w ? img.clone().resize(w, h, { fit: "fill", kernel: "lanczos3" }) : img.clone();
  const { data, info } = await p.removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const out = new Float32Array(info.width * info.height * 3);
  for (let i = 0; i < info.width * info.height; i++)
    for (let c = 0; c < 3; c++) out[i * 3 + c] = data[i * info.channels + c] / 255;
  return { data: out, w: info.width, h: info.height, ch: 3 };
}

function toLab(r: number, g: number, b: number): RGB {
  const lin = (v: number) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
  const R = lin(r), G = lin(g), B = lin(b);
  const x = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047;
  const y = R * 0.2126 + G * 0.7152 + B * 0.0722;
  const z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const fx = f(x), fy = f(y), fz = f(z);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

function luminance(r: Raw): Float32Array {
  const out = new Float32Array(r.w * r.h);
  for (let i = 0; i < out.length; i++) out[i] = 0.2126 * r.data[i * 3] + 0.7152 * r.data[i * 3 + 1] + 0.0722 * r.data[i * 3 + 2];
  return out;
}

/** Separable box blur with a running sum (radius r). */
function boxBlur(src: Float32Array, w: number, h: number, r: number): Float32Array {
  if (r < 1) return Float32Array.from(src);
  const tmp = new Float32Array(w * h);
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    let acc = 0;
    const row = y * w;
    for (let x = -r; x <= r; x++) acc += src[row + Math.min(w - 1, Math.max(0, x))];
    for (let x = 0; x < w; x++) {
      tmp[row + x] = acc / (2 * r + 1);
      acc += src[row + Math.min(w - 1, x + r + 1)] - src[row + Math.max(0, x - r)];
    }
  }
  for (let x = 0; x < w; x++) {
    let acc = 0;
    for (let y = -r; y <= r; y++) acc += tmp[Math.min(h - 1, Math.max(0, y)) * w + x];
    for (let y = 0; y < h; y++) {
      out[y * w + x] = acc / (2 * r + 1);
      acc += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x];
    }
  }
  return out;
}

/** Binary dilation/erosion with a square of radius r, via box blur. */
const dilate = (m: Float32Array, w: number, h: number, r: number) => boxBlur(m, w, h, r).map((v) => (v > 0.001 ? 1 : 0));
const erode = (m: Float32Array, w: number, h: number, r: number) => boxBlur(m, w, h, r).map((v) => (v > 0.999 ? 1 : 0));

function inBox(x: number, y: number, w: number, h: number, b: Box) {
  return x >= b[0] * w && x < (b[0] + b[2]) * w && y >= b[1] * h && y < (b[1] + b[3]) * h;
}

/** Labels 4-connected components of m > 0.5. Returns labels and sizes. */
function components(m: Float32Array, w: number, h: number) {
  const lab = new Int32Array(w * h).fill(-1);
  const sizes: number[] = [];
  const stack: number[] = [];
  for (let i = 0; i < w * h; i++) {
    if (m[i] < 0.5 || lab[i] >= 0) continue;
    const id = sizes.length;
    let n = 0;
    lab[i] = id;
    stack.push(i);
    while (stack.length) {
      const j = stack.pop()!;
      n++;
      const x = j % w, y = (j / w) | 0;
      const nb = [x > 0 ? j - 1 : -1, x < w - 1 ? j + 1 : -1, y > 0 ? j - w : -1, y < h - 1 ? j + w : -1];
      for (const k of nb) if (k >= 0 && m[k] >= 0.5 && lab[k] < 0) {
        lab[k] = id;
        stack.push(k);
      }
    }
    sizes.push(n);
  }
  return { lab, sizes };
}

/** Fills holes: background not reachable from the border becomes foreground. */
function fillHoles(m: Float32Array, w: number, h: number) {
  const outside = new Uint8Array(w * h);
  const stack: number[] = [];
  const push = (i: number) => {
    if (!outside[i] && m[i] < 0.5) {
      outside[i] = 1;
      stack.push(i);
    }
  };
  for (let x = 0; x < w; x++) {
    push(x);
    push((h - 1) * w + x);
  }
  for (let y = 0; y < h; y++) {
    push(y * w);
    push(y * w + w - 1);
  }
  while (stack.length) {
    const j = stack.pop()!;
    const x = j % w, y = (j / w) | 0;
    if (x > 0) push(j - 1);
    if (x < w - 1) push(j + 1);
    if (y > 0) push(j - w);
    if (y < h - 1) push(j + w);
  }
  return m.map((v, i) => (v >= 0.5 || !outside[i] ? 1 : 0));
}

/** k-means on 3-vectors. */
function kmeans(pts: number[][], k: number, iters = 12): number[][] {
  if (pts.length <= k) return pts;
  const r = rng(7);
  let cs = Array.from({ length: k }, () => pts[Math.floor(r() * pts.length)].slice());
  for (let it = 0; it < iters; it++) {
    const sum = cs.map(() => [0, 0, 0, 0]);
    for (const p of pts) {
      let best = 0, bd = Infinity;
      for (let c = 0; c < cs.length; c++) {
        const d = (p[0] - cs[c][0]) ** 2 + (p[1] - cs[c][1]) ** 2 + (p[2] - cs[c][2]) ** 2;
        if (d < bd) {
          bd = d;
          best = c;
        }
      }
      sum[best][0] += p[0];
      sum[best][1] += p[1];
      sum[best][2] += p[2];
      sum[best][3]++;
    }
    cs = sum.filter((s) => s[3] > 0).map((s) => [s[0] / s[3], s[1] / s[3], s[2] / s[3]]);
  }
  return cs;
}

// ---------------------------------------------------------------- segmentation

/** Even-odd scanline fill of a polygon given in percent of the image. */
function rasterPoly(poly: Pt[], w: number, h: number): Float32Array {
  const m = new Float32Array(w * h);
  const pts = poly.map(([x, y]) => [(x / 100) * w, (y / 100) * h]);
  for (let y = 0; y < h; y++) {
    const yc = y + 0.5;
    const xs: number[] = [];
    for (let i = 0; i < pts.length; i++) {
      const [x1, y1] = pts[i];
      const [x2, y2] = pts[(i + 1) % pts.length];
      if ((y1 <= yc && y2 > yc) || (y2 <= yc && y1 > yc)) xs.push(x1 + ((yc - y1) / (y2 - y1)) * (x2 - x1));
    }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2)
      for (let x = Math.max(0, Math.ceil(xs[k] - 0.5)); x < Math.min(w, Math.floor(xs[k + 1] + 0.5)); x++) m[y * w + x] = 1;
  }
  return m;
}

function polyRegion(seg: Seg, w: number, h: number): Float32Array | null {
  if (!seg.poly) return null;
  const m = rasterPoly(seg.poly, w, h);
  for (const c of seg.cutPoly ?? []) {
    const hole = rasterPoly(c, w, h);
    for (let i = 0; i < m.length; i++) if (hole[i]) m[i] = 0;
  }
  return m;
}

/** Returns a soft score (1 = subject) at the analysis size. */
function score(r: Raw, seg: Seg): Float32Array {
  const { w, h } = r;
  const n = w * h;
  if (seg.method === "luma") {
    const L = luminance(r);
    const border: number[] = [];
    for (let x = 0; x < w; x++) border.push(L[x], L[(h - 1) * w + x]);
    for (let y = 0; y < h; y++) border.push(L[y * w], L[y * w + w - 1]);
    border.sort((a, b) => a - b);
    const bg = border[Math.floor(border.length / 2)];
    const t = seg.t ?? 0.08;
    const base = L.map((v) => smooth(0, t * 2, seg.dark ? bg - v : v - bg));
    if (seg.chroma) {
      const c = seg.chroma;
      for (let i = 0; i < w * h; i++) {
        const R = r.data[i * 3], G = r.data[i * 3 + 1], B = r.data[i * 3 + 2];
        const sat = Math.max(R, G, B) - Math.min(R, G, B);
        base[i] = Math.max(base[i], smooth(c * 0.6, c * 1.4, sat));
      }
    }
    return base;
  }
  if (seg.method === "poly") return polyRegion(seg, w, h)!;
  if (seg.method === "density") {
    // Engravings: the figure is dense hatching, the sky sparse lines.
    const L = luminance(r);
    const dark = L.map((v) => 1 - v);
    const dens = boxBlur(boxBlur(dark, w, h, 4), w, h, 4);
    const t = seg.t ?? 0.35;
    return dens.map((v) => smooth(t - 0.06, t + 0.06, v));
  }
  // Colour model, GrabCut style: seed from the border (bg) and the fg boxes, then
  // re-estimate both models from the current mask twice.
  const lab: RGB[] = new Array(n);
  for (let i = 0; i < n; i++) lab[i] = toLab(r.data[i * 3], r.data[i * 3 + 1], r.data[i * 3 + 2]);
  const step = Math.max(1, Math.floor(Math.sqrt(n / 40000)));
  const band = Math.max(2, Math.round(Math.min(w, h) * 0.025));
  const isBorder = (x: number, y: number) => x < band || y < band || x >= w - band || y >= h - band;
  const near = (p: RGB, cs: number[][]) => {
    let bd = Infinity;
    for (const c of cs) bd = Math.min(bd, (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2);
    return Math.sqrt(bd);
  };
  const scoreWith = (cb: number[][], cf: number[][]) => {
    const s = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const db = near(lab[i], cb);
      const df = near(lab[i], cf);
      s[i] = db / (db + df + 1e-6);
    }
    return boxBlur(s, w, h, 1);
  };
  let bgPts: number[][] = [];
  let fgPts: number[][] = [];
  const region = polyRegion(seg, w, h);
  const deep = region ? erode(region, w, h, Math.round(Math.min(w, h) * 0.02)) : null;
  for (let y = 0; y < h; y += step)
    for (let x = 0; x < w; x += step) {
      const i = y * w + x;
      if (region && !region[i]) bgPts.push([...lab[i]]);
      else if ((deep && deep[i]) || (seg.fg ?? []).some((b) => inBox(x, y, w, h, b))) fgPts.push([...lab[i]]);
      else if (isBorder(x, y) || (seg.bg ?? []).some((b) => inBox(x, y, w, h, b))) bgPts.push([...lab[i]]);
    }
  let s = scoreWith(kmeans(bgPts, 8), kmeans(fgPts, 8));
  for (let it = 0; it < 2; it++) {
    const m = cleanMask(floodBackground(r, s, seg), w, h, seg);
    const inner = erode(m, w, h, 3);
    const outer = erode(m.map((v) => 1 - v), w, h, 3);
    bgPts = [];
    fgPts = [];
    for (let y = 0; y < h; y += step)
      for (let x = 0; x < w; x += step) {
        const i = y * w + x;
        if (inner[i]) fgPts.push([...lab[i]]);
        else if (outer[i]) bgPts.push([...lab[i]]);
      }
    if (fgPts.length < 50 || bgPts.length < 50) break;
    s = scoreWith(kmeans(bgPts, 10), kmeans(fgPts, 10));
  }
  return s;
}

/**
 * Background = what floods in from the border through low-score pixels whose
 * colour changes smoothly. Shadows inside the figure are not reachable, so they stay.
 */
function floodBackground(r: Raw, sc: Float32Array, seg: Seg) {
  const { w, h } = r;
  const tHi = seg.hi ?? 0.55;
  const tol = seg.tol ?? 0.05;
  const bg = new Uint8Array(w * h);
  const stack: number[] = [];
  const push = (i: number) => {
    if (!bg[i] && sc[i] < tHi) {
      bg[i] = 1;
      stack.push(i);
    }
  };
  for (let x = 0; x < w; x++) {
    push(x);
    push((h - 1) * w + x);
  }
  for (let y = 0; y < h; y++) {
    push(y * w);
    push(y * w + w - 1);
  }
  const region = polyRegion(seg, w, h);
  if (region)
    for (let i = 0; i < w * h; i++)
      if (!region[i] && !bg[i]) {
        bg[i] = 1;
        stack.push(i);
      }
  const diff = (a: number, b: number) =>
    Math.abs(r.data[a * 3] - r.data[b * 3]) + Math.abs(r.data[a * 3 + 1] - r.data[b * 3 + 1]) + Math.abs(r.data[a * 3 + 2] - r.data[b * 3 + 2]);
  while (stack.length) {
    const i = stack.pop()!;
    const x = i % w, y = (i / w) | 0;
    for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y > 0 ? i - w : -1, y < h - 1 ? i + w : -1]) {
      if (j < 0 || bg[j]) continue;
      // Clear background passes freely; ambiguous pixels need a smooth colour step.
      const d = diff(i, j);
      if (sc[j] < tHi - 0.15 || (sc[j] < tHi && d < tol) || (sc[j] < tHi + 0.15 && d < tol * 0.35)) {
        bg[j] = 1;
        stack.push(j);
      }
    }
  }
  const hole = seg.hole ?? 0;
  return Float32Array.from(bg, (v, i) => (region && !region[i] ? 0 : hole && sc[i] < hole ? 0 : 1 - v));
}

function cleanMask(sc: Float32Array, w: number, h: number, seg: Seg): Float32Array {
  let m = sc.map((v) => (v >= 0.5 ? 1 : 0));
  for (const b of seg.cut ?? []) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (inBox(x, y, w, h, b)) m[y * w + x] = 0;
  const cl = seg.close ?? 2;
  const op = seg.open ?? 2;
  if (cl) m = erode(dilate(m, w, h, cl), w, h, cl);
  if (op) m = dilate(erode(m, w, h, op), w, h, op);
  // Keep the components that touch an fg box (or the largest).
  const { lab, sizes } = components(m, w, h);
  const keep = new Set<number>();
  if (seg.largest || !seg.fg?.length) {
    let best = -1, bs = 0;
    sizes.forEach((s, i) => s > bs && ((bs = s), (best = i)));
    if (best >= 0) keep.add(best);
  } else {
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const l = lab[y * w + x];
        if (l >= 0 && seg.fg.some((b) => inBox(x, y, w, h, b)) && sizes[l] > w * h * 0.002) keep.add(l);
      }
  }
  m = m.map((_, i) => (keep.has(lab[i]) ? 1 : 0));
  m = fillHoles(m, w, h);
  for (const b of seg.keep ?? []) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (inBox(x, y, w, h, b)) m[y * w + x] = 1;
  for (const b of seg.cut ?? []) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (inBox(x, y, w, h, b)) m[y * w + x] = 0;
  return m;
}

/** Guided filter (He et al.): the upsampled mask snaps to edges in the grey guide image. */
function guided(I: Float32Array, p: Float32Array, w: number, h: number, r: number, eps: number) {
  const mI = boxBlur(I, w, h, r);
  const mp = boxBlur(p, w, h, r);
  const Ip = boxBlur(I.map((v, i) => v * p[i]), w, h, r);
  const II = boxBlur(I.map((v) => v * v), w, h, r);
  const a = new Float32Array(w * h);
  const b = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const cov = Ip[i] - mI[i] * mp[i];
    const v = II[i] - mI[i] * mI[i];
    a[i] = cov / (v + eps);
    b[i] = mp[i] - a[i] * mI[i];
  }
  const ma = boxBlur(a, w, h, r);
  const mb = boxBlur(b, w, h, r);
  return I.map((v, i) => clamp01(ma[i] * v + mb[i]));
}

/** Full-resolution alpha for a cropped image. */
async function cutout(img: Sharp, seg: Seg, key = ""): Promise<{ alpha: Float32Array<ArrayBufferLike>; w: number; h: number; full: Raw }> {
  const meta = await img.metadata();
  const W = meta.width!, H = meta.height!;
  if (seg.method === "matte") return matteCutout(img, W, H, key, seg);
  const scale = Math.min(1, 900 / Math.max(W, H));
  const aw = Math.max(8, Math.round(W * scale)), ah = Math.max(8, Math.round(H * scale));
  const small = await raw(img.clone().blur(0.8), aw, ah);
  const sc0 = score(small, seg);
  const fl = seg.method === "density" || seg.method === "poly" ? sc0 : floodBackground(small, sc0, seg);
  // fillHoles closes enclosed gaps; `hole` re-opens the ones that read as background.
  const hole = seg.hole ?? 0;
  const m = cleanMask(fl, aw, ah, seg).map((v, i) => (hole && sc0[i] < hole ? 0 : v));
  if (process.env.SEG_DEBUG) {
    const dbg = (a: Float32Array, n: string) =>
      sharp(Buffer.from(a.map((v) => Math.round(v * 255))), { raw: { width: aw, height: ah, channels: 1 } }).png().toFile(path.join(process.env.SEG_DEBUG!, n));
    await dbg(sc0, "score.png");
    await dbg(fl, "flood.png");
    await dbg(m, "mask.png");
    await sharp(Buffer.from(small.data.map((v) => Math.round(v * 255))), { raw: { width: aw, height: ah, channels: 3 } }).png().toFile(path.join(process.env.SEG_DEBUG!, "small.png"));
  }
  const up = await sharp(Buffer.from(m.map((v) => v * 255).map(Math.round)), { raw: { width: aw, height: ah, channels: 1 } })
    .resize(W, H, { kernel: "cubic" })
    .blur(Math.max(0.6, 1 / scale / 2))
    .extractChannel(0)
    .raw()
    .toBuffer({ resolveWithObject: true });
  const p = new Float32Array(W * H);
  for (let i = 0; i < p.length; i++) p[i] = up.data[i * up.info.channels] / 255;
  const full = await raw(img, W, H);
  const I = luminance(full);
  const r = Math.max(4, Math.round(Math.max(W, H) / 300));
  let alpha: Float32Array<ArrayBufferLike> = guided(I, p, W, H, r, 1e-3);
  // 1 px matte: tighten the edge so no background fringe survives, then a light feather.
  alpha = alpha.map((v) => smooth(0.38, 0.72, v));
  alpha = boxBlur(alpha, W, H, 1);
  return { alpha, w: W, h: H, full };
}

/**
 * A BiRefNet matte, already soft and clean: tightened a touch at the edge so no
 * background tone survives in the half-transparent rim, then a hairline feather.
 */
async function matteCutout(img: Sharp, W: number, H: number, key: string, { cutPoly: cuts = [], unmix }: Seg) {
  const file = path.join(ROOT, "assets-src", "mattes", `${key}.png`);
  if (!fs.existsSync(file)) throw new Error(`${key}: no matte at ${file}; run scripts/matte.py ${key}`);
  const m = await sharp(file).resize(W, H, { fit: "fill", kernel: "lanczos3" }).extractChannel(0).raw().toBuffer({ resolveWithObject: true });
  let alpha: Float32Array<ArrayBufferLike> = new Float32Array(W * H);
  const full = await raw(img, W, H);
  for (let i = 0; i < W * H; i++) {
    const a = m.data[i * m.info.channels] / 255;
    alpha[i] = unmix ? a : smooth(0.18, 0.82, a);
    if (unmix && a > 0 && a < 1)
      for (let c = 0; c < 3; c++) full.data[i * 3 + c] = clamp01((full.data[i * 3 + c] - (1 - a) * unmix) / Math.max(a, 0.15));
  }
  // Anything the matte keeps that is not the sculpture (a mounting rod, say) is cut away.
  for (const c of cuts) {
    let hole = rasterPoly(c, W, H);
    if (unmix) hole = boxBlur(hole, W, H, 1); // no feather follows, so the cut brings its own
    for (let i = 0; i < hole.length; i++) alpha[i] *= 1 - hole[i];
  }
  if (!unmix) alpha = boxBlur(alpha, W, H, 1);
  return { alpha, w: W, h: H, full };
}

// ---------------------------------------------------------------- tone and output

function bbox(alpha: Float32Array, w: number, h: number) {
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (alpha[y * w + x] > 0.04) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
  return { x0, y0, x1, y1 };
}

function mapStops(t: number, stops: [number, RGB][]): RGB {
  for (let i = 1; i < stops.length; i++) {
    const [t1, c1] = stops[i];
    const [t0, c0] = stops[i - 1];
    if (t <= t1) {
      const k = (t - t0) / (t1 - t0 || 1);
      return [c0[0] + (c1[0] - c0[0]) * k, c0[1] + (c1[1] - c0[1]) * k, c0[2] + (c1[2] - c0[2]) * k];
    }
  }
  return stops[stops.length - 1][1];
}

/** Grey tone inside the mask: percentile stretch, gentle S-curve, optional gamma, a little grain. */
function tone(full: Raw, alpha: Float32Array, gamma = 1, grain = 0.022, seed = 1) {
  const L = luminance(full);
  const vals: number[] = [];
  for (let i = 0; i < L.length; i += 7) if (alpha[i] > 0.6) vals.push(L[i]);
  vals.sort((a, b) => a - b);
  const lo = vals[Math.floor(vals.length * 0.01)] ?? 0;
  const hi = vals[Math.floor(vals.length * 0.995)] ?? 1;
  const span = Math.max(0.05, hi - lo);
  const r = rng(seed);
  return L.map((v) => {
    let t = clamp01((v - lo) / span);
    t = Math.pow(t, gamma);
    t = t + (t * t * (3 - 2 * t) - t) * 0.55; // gentle S-curve
    t += (r() - 0.5) * grain * 2;
    return clamp01(t);
  });
}

/** Deepens hollows (tone darker than its surroundings inside the figure) by `amount`. */
function deepen(t: Float32Array, alpha: Float32Array, w: number, h: number, amount: number) {
  const r = Math.round(Math.max(w, h) * 0.018);
  const cover = boxBlur(alpha, w, h, r);
  const around = boxBlur(t.map((v, i) => v * alpha[i]), w, h, r);
  return t.map((v, i) => clamp01(v - amount * Math.max(0, around[i] / Math.max(0.01, cover[i]) - v)));
}

/** Stone grain at two scales: fine speckle, and a faint mottling a few pixels across. */
function stoneGrain(t: Float32Array, w: number, h: number, { amount, clear }: { amount: number; clear?: Box }) {
  const r = rng(11);
  const noise = Float32Array.from(t, () => r() - 0.5);
  const fine = boxBlur(noise, w, h, 1);
  const mottle = boxBlur(boxBlur(noise, w, h, 4), w, h, 4);
  return t.map((v, i) => {
    let k = amount;
    if (clear) {
      const dx = ((i % w) / w - (clear[0] + clear[2] / 2)) / (clear[2] / 2);
      const dy = (Math.floor(i / w) / h - (clear[1] + clear[3] / 2)) / (clear[3] / 2);
      k *= 0.33 + 0.67 * smooth(0.7, 1.2, Math.hypot(dx, dy));
    }
    return clamp01(v + (fine[i] * 3 + mottle[i] * 9) * k);
  });
}

/**
 * "2x" is `top` times the CSS width: 2 for foreground art, 1.5 for background layers.
 * `band` keeps only that horizontal slice of the resized image, at the same scale.
 */
async function writeVariants(
  base: string, rgba: Buffer, w: number, h: number, cssW: number, top = 2, alphaQuality = 90,
  { band, avifQuality = 58 }: { band?: [number, number]; avifQuality?: number } = {},
) {
  const files: Record<string, string> = {};
  for (const [tag, scale] of [["1x", 1], ["2x", top]] as const) {
    const tw = Math.min(w, Math.round(cssW * scale));
    let img = sharp(rgba, { raw: { width: w, height: h, channels: 4 } }).resize({ width: tw, kernel: "lanczos3" });
    if (band) {
      const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
      const left = Math.round(band[0] * tw);
      img = sharp(data, { raw: info }).extract({ left, top: 0, width: Math.round(band[1] * tw) - left, height: info.height });
    }
    await img.clone().webp({ quality: 82, alphaQuality, effort: 5 }).toFile(`${base}-${tag}.webp`);
    await img.clone().avif({ quality: avifQuality, effort: 5 }).toFile(`${base}-${tag}.avif`);
    files[tag] = path.relative(PUB, `${base}-${tag}`).split(path.sep).join("/");
  }
  return files;
}

async function processStatue(p: Pick, manifest: Manifest) {
  const img = await loadCropped(sourceOf(p), p.crop);
  const seg: Seg = p.seg ?? { method: "luma" };
  const { alpha, w, h, full } = await cutout(img, seg, p.key);
  let grey = tone(full, alpha, p.gamma ?? 1, p.kind === "statue" ? 0.022 : 0.015, p.key.length);
  if (p.shade) grey = deepen(grey, alpha, w, h, p.shade);
  if (p.stone) grey = stoneGrain(grey, w, h, p.stone);
  const bb = bbox(alpha, w, h);
  const pad = Math.round(Math.max(w, h) * 0.01);
  const shadowH = p.shadow ? Math.round((bb.x1 - bb.x0) * 0.09) : 0;
  const x0 = Math.max(0, bb.x0 - pad), y0 = Math.max(0, bb.y0 - pad);
  const cw = Math.min(w, bb.x1 + pad) - x0;
  const chh = (p.flush ? bb.y1 + 1 : Math.min(h, bb.y1 + pad)) - y0;
  const outH = chh + shadowH;

  // Soft contact shadow: an ellipse centred under the lowest part of the figure.
  let footL = w, footR = 0;
  for (let y = bb.y1 - Math.round((bb.y1 - bb.y0) * 0.03); y <= bb.y1; y++)
    for (let x = bb.x0; x <= bb.x1; x++) if (alpha[y * w + x] > 0.5) {
        footL = Math.min(footL, x);
        footR = Math.max(footR, x);
      }
  const sx = (footL + footR) / 2 - x0;
  const srx = Math.max(10, ((footR - footL) / 2) * 1.15);
  const sy = bb.y1 - y0;

  for (const mode of ["day", "night"] as const) {
    const buf = Buffer.alloc(cw * outH * 4);
    for (let y = 0; y < outH; y++)
      for (let x = 0; x < cw; x++) {
        const o = (y * cw + x) * 4;
        let a = 0;
        let rgb: RGB = [0, 0, 0];
        if (y < chh) {
          const i = (y + y0) * w + (x + x0);
          a = alpha[i];
          const t = grey[i];
          rgb = mode === "day" ? [t * 255, t * 255, t * 255] : mapStops(t, NIGHT_STOPS);
        }
        if (shadowH) {
          const dx = (x - sx) / srx;
          const dy = (y - sy) / Math.max(4, shadowH * 0.55);
          const d = dx * dx + dy * dy;
          const sa = d < 1 ? (1 - d) ** 1.6 * (mode === "day" ? 0.32 : 0.5) : 0;
          const sc: RGB = mode === "day" ? [20, 20, 22] : C.abyss;
          // Shadow sits behind the figure.
          const outA = a + sa * (1 - a);
          if (outA > 0) {
            rgb = [
              (rgb[0] * a + sc[0] * sa * (1 - a)) / outA,
              (rgb[1] * a + sc[1] * sa * (1 - a)) / outA,
              (rgb[2] * a + sc[2] * sa * (1 - a)) / outA,
            ];
          }
          a = outA;
        }
        buf[o] = rgb[0];
        buf[o + 1] = rgb[1];
        buf[o + 2] = rgb[2];
        buf[o + 3] = Math.round(clamp01(a) * 255);
      }
    const files = await writeVariants(path.join(OUT_ART, `${p.key}-${mode}`), buf, cw, outH, p.width ?? 400);
    setFiles(manifest, p, mode, files);
  }
  const cssW = p.width ?? 400;
  setSize(manifest, p, cssW, Math.round((cssW * outH) / cw));
}

async function processEngraving(p: Pick, manifest: Manifest) {
  const img = await loadCropped(sourceOf(p), p.crop);
  const meta = await img.metadata();
  const tw = Math.min(meta.width!, Math.round((p.width ?? 1200) * 1.5));
  const r = await raw(img, tw, Math.round((tw * meta.height!) / meta.width!));
  const L = luminance(r);
  // Paper tone → transparent, ink → opaque. Stretch from the paper's own level.
  const sorted = Float32Array.from(L).sort();
  const paper = sorted[Math.floor(sorted.length * 0.9)];
  const inkLo = sorted[Math.floor(sorted.length * 0.02)];
  // One theme-neutral mask: the site tints it black (Day) or pale blue (Night) in CSS,
  // so a visitor downloads it once and switching theme costs nothing.
  const buf = Buffer.alloc(r.w * r.h * 4);
  for (let i = 0; i < L.length; i++) {
    const d = clamp01((paper - L[i]) / Math.max(0.1, paper - inkLo));
    buf[i * 4 + 3] = Math.round(Math.pow(d, 0.85) * 255);
  }
  const files = await writeVariants(path.join(OUT_ART, `${p.key}-ink`), buf, r.w, r.h, p.width ?? 1200, 1.5, 55);
  setFiles(manifest, p, "day", files);
  setFiles(manifest, p, "night", files);
  setSize(manifest, p, p.width ?? 1200, Math.round(((p.width ?? 1200) * r.h) / r.w));
  // Phones see only a band of a wide engraving: send that band at full resolution, encoded a
  // little harder (the ink lines survive; only the paper grain loses a trace of noise).
  if (p.phone) {
    const phone = await writeVariants(path.join(OUT_ART, `${p.key}-ink-phone`), buf, r.w, r.h, p.width ?? 1200, 1.5, 55, {
      band: p.phone,
      avifQuality: 34,
    });
    manifest.assets[p.key].phone = { ...phone, band: p.phone };
  }
}

/** Sky paintings: blue sky → transparent, clouds kept with their real light and shade. */
async function processCloud(p: Pick, manifest: Manifest) {
  const img = await loadCropped(sourceOf(p), p.crop);
  const meta = await img.metadata();
  const tw = Math.min(meta.width!, Math.round((p.width ?? 1600) * 1.25));
  const r = await raw(img, tw, Math.round((tw * meta.height!) / meta.width!));
  const n = r.w * r.h;
  const L = luminance(r);
  const blue = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const R = r.data[i * 3], G = r.data[i * 3 + 1], B = r.data[i * 3 + 2];
    blue[i] = B - (R + G) / 2; // sky is clearly bluer than cloud
  }
  const bs = boxBlur(blue, r.w, r.h, 2);
  const t = (p.seg?.t as number | undefined) ?? 0.06;
  const sortedL = Float32Array.from(L).sort();
  const lo = sortedL[Math.floor(n * 0.03)], hi = sortedL[Math.floor(n * 0.995)];
  const mid = sortedL[Math.floor(n * ((p.seg?.hi as number | undefined) ?? 0.5))];
  const top = sortedL[Math.floor(n * 0.97)];
  const Ls = boxBlur(L, r.w, r.h, 2);
  for (const mode of ["day", "night"] as const) {
    const buf = Buffer.alloc(n * 4);
    for (let i = 0; i < n; i++) {
      const y = Math.floor(i / r.w);
      // Fade out the top and bottom edges so layers never show a seam.
      const edge = smooth(0, 0.12, y / r.h) * smooth(0, 0.12, 1 - y / r.h) * smooth(0, 0.06, (i % r.w) / r.w) * smooth(0, 0.06, 1 - (i % r.w) / r.w);
      // Only cloud brighter than the median sky survives; blue sky goes regardless.
      const a = smooth(mid, top, Ls[i]) * (1 - smooth(t * 0.2, t * 1.6, bs[i])) * edge;
      const v = clamp01((L[i] - lo) / (hi - lo));
      // White highlights, cobalt-tinted shadows.
      const rgb: RGB =
        mode === "day"
          ? mapStops(v, [[0, hex("#93A3D4")], [0.5, hex("#D3DBF0")], [1, hex("#FFFFFF")]])
          : mapStops(v, [[0, hex("#2A3FA8")], [0.55, hex("#7F95E8")], [1, hex("#DCE4FF")]]);
      buf[i * 4] = rgb[0];
      buf[i * 4 + 1] = rgb[1];
      buf[i * 4 + 2] = rgb[2];
      buf[i * 4 + 3] = Math.round(clamp01(a) * 255 * (mode === "day" ? 1 : 0.85));
    }
    const files = await writeVariants(path.join(OUT_ART, `${p.key}-${mode}`), buf, r.w, r.h, p.width ?? 1600, 1.5, 70);
    setFiles(manifest, p, mode, files);
  }
  setSize(manifest, p, p.width ?? 1600, Math.round(((p.width ?? 1600) * r.h) / r.w));
}

// ---------------------------------------------------------------- silhouettes (contour tracing)

/** Marching squares on a binary grid; returns closed loops (outer edges and holes). */
function marchingSquares(m: Uint8Array, w: number, h: number): Pt[][] {
  const at = (x: number, y: number) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : m[y * w + x]);
  const segs = new Map<string, Pt[]>();
  const key = (p: Pt) => `${p[0]},${p[1]}`;
  const add = (a: Pt, b: Pt) => {
    const k = key(a);
    if (!segs.has(k)) segs.set(k, []);
    segs.get(k)!.push(b);
  };
  for (let y = -1; y < h; y++)
    for (let x = -1; x < w; x++) {
      const tl = at(x, y), tr = at(x + 1, y), br = at(x + 1, y + 1), bl = at(x, y + 1);
      const c = (tl << 3) | (tr << 2) | (br << 1) | bl;
      const T: Pt = [x + 1, y + 0.5], R: Pt = [x + 1.5, y + 1], B: Pt = [x + 1, y + 1.5], L: Pt = [x + 0.5, y + 1];
      // Directed edges with the filled side on the right, so loops chain consistently.
      switch (c) {
        case 1: add(L, B); break;
        case 2: add(B, R); break;
        case 3: add(L, R); break;
        case 4: add(R, T); break;
        case 5: add(L, T); add(R, B); break;
        case 6: add(B, T); break;
        case 7: add(L, T); break;
        case 8: add(T, L); break;
        case 9: add(T, B); break;
        case 10: add(T, R); add(B, L); break;
        case 11: add(T, R); break;
        case 12: add(R, L); break;
        case 13: add(R, B); break;
        case 14: add(B, L); break;
      }
    }
  const loops: Pt[][] = [];
  for (const [k, outs] of segs) {
    while (outs.length) {
      const start = k.split(",").map(Number) as Pt;
      const loop: Pt[] = [start];
      let cur = outs.pop()!;
      let guard = 0;
      while (key(cur) !== k && guard++ < 1e6) {
        loop.push(cur);
        const next = segs.get(key(cur));
        if (!next?.length) break;
        cur = next.pop()!;
      }
      if (loop.length > 8) loops.push(loop);
    }
  }
  return loops;
}

/** Douglas-Peucker on a closed loop: split at the point farthest from the start, simplify both halves. */
function simplifyLoop(l: Pt[], eps: number): Pt[] {
  let far = 0, fd = -1;
  l.forEach((p, i) => {
    const d = (p[0] - l[0][0]) ** 2 + (p[1] - l[0][1]) ** 2;
    if (d > fd) {
      fd = d;
      far = i;
    }
  });
  const a = douglasPeucker(l.slice(0, far + 1), eps);
  const b = douglasPeucker([...l.slice(far), l[0]], eps);
  return [...a.slice(0, -1), ...b.slice(0, -1)];
}
function douglasPeucker(pts: Pt[], eps: number): Pt[] {
  if (pts.length < 3) return pts;
  const [a, b] = [pts[0], pts[pts.length - 1]];
  let idx = -1, dmax = 0;
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  for (let i = 1; i < pts.length - 1; i++) {
    const d = Math.abs(dy * pts[i][0] - dx * pts[i][1] + b[0] * a[1] - b[1] * a[0]) / len;
    if (d > dmax) {
      dmax = d;
      idx = i;
    }
  }
  if (dmax <= eps) return [a, b];
  return [...douglasPeucker(pts.slice(0, idx + 1), eps).slice(0, -1), ...douglasPeucker(pts.slice(idx), eps)];
}

/** Smooth closed path through the simplified points (quadratic curves through edge midpoints). */
function loopToPath(pts: Pt[], s: number) {
  const f = (v: number) => (v * s).toFixed(1).replace(/\.0$/, "");
  const n = pts.length;
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let d = `M${f(mid(pts[n - 1], pts[0])[0])} ${f(mid(pts[n - 1], pts[0])[1])}`;
  for (let i = 0; i < n; i++) {
    const m = mid(pts[i], pts[(i + 1) % n]);
    d += `Q${f(pts[i][0])} ${f(pts[i][1])} ${f(m[0])} ${f(m[1])}`;
  }
  return d + "Z";
}

async function processSilhouettes(p: Pick, out: Record<string, { w: number; h: number; d: string; source: string }>) {
  for (const fig of p.figures ?? []) {
    const img = await loadCropped(sourceOf(p), fig.crop);
    const meta = await img.metadata();
    const scale = Math.min(1, 700 / Math.max(meta.width!, meta.height!));
    const w = Math.round(meta.width! * scale), h = Math.round(meta.height! * scale);
    const r = await raw(img.clone().blur(1), w, h);
    // Black glaze: dark and unsaturated. Red-figure (invert): the orange clay figure.
    const sc = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) {
      const R = r.data[i * 3], G = r.data[i * 3 + 1], B = r.data[i * 3 + 2];
      const lum = 0.2126 * R + 0.7152 * G + 0.0722 * B;
      sc[i] = fig.invert ? clamp01((R - B) * 2.2 - 0.2) : 1 - smooth((fig.t ?? 0.22) - 0.05, (fig.t ?? 0.22) + 0.05, lum);
    }
    let m = sc.map((v) => (v > 0.5 ? 1 : 0));
    m = erode(dilate(m, w, h, 2), w, h, 2);
    m = dilate(erode(m, w, h, 1), w, h, 1);
    const { lab, sizes } = components(m, w, h);
    let best = -1, bs = 0;
    sizes.forEach((s, i) => s > bs && ((bs = s), (best = i)));
    const bin = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) bin[i] = lab[i] === best ? 1 : 0;
    const filled = fillHoles(Float32Array.from(bin), w, h);
    // Keep small interior gaps (between limbs) by tracing the unfilled mask, but drop specks.
    const loops = marchingSquares(bin, w, h)
      .map((l) => simplifyLoop(l, 0.9))
      .filter((l) => l.length >= 4);
    const k = 400 / Math.max(w, h);
    const d = loops.map((l) => loopToPath(l, k)).join("");
    void filled;
    out[fig.name] = { w: Math.round(w * k), h: Math.round(h * k), d, source: p.key };
    console.log(`silhouette ${fig.name} (${loops.length} loops, ${d.length} chars)`);
  }
}

// ---------------------------------------------------------------- photos

async function processPortraitCrops() {
  if (!portrait.consent) return;

  const source = sharp(path.join(PUB, portrait.file));
  const { width: originalWidth, height: originalHeight } = await source.metadata();
  for (const { path: output, width, height } of portraitCrops) {
    await source.clone()
      .extract({ left: Math.floor((originalWidth - width) / 2), top: Math.floor((originalHeight - height) / 2), width, height })
      .jpeg({ quality: 87, mozjpeg: true })
      .toFile(path.join(PUB, output));
    console.log(`portrait ${width}x${height}`);
  }
}

async function colourPhoto(file: string, out: string, maxW = 1000) {
  const base = sharp(file).rotate().resize({ width: maxW, withoutEnlargement: true });
  const r = await raw(base);
  const rand = rng(91);
  const px = Buffer.alloc(r.w * r.h * 3);
  for (let i = 0; i < r.w * r.h; i++) {
    const R = r.data[i * 3], G = r.data[i * 3 + 1], B = r.data[i * 3 + 2];
    const l = 0.2126 * R + 0.7152 * G + 0.0722 * B;
    const n = (rand() - 0.5) * 0.12; // ~6% grain
    for (let c = 0; c < 3; c++) {
      let v = r.data[i * 3 + c];
      v = l + (v - l) * 0.82; // muted colour
      v = 0.045 + v * 0.935; // lifted blacks, a touch of paper in the whites
      v = v + n * (0.35 + 0.65 * (1 - Math.abs(l - 0.5) * 2));
      px[i * 3 + c] = Math.round(clamp01(v) * 255);
    }
    void G;
    void B;
    void R;
  }
  await sharp(px, { raw: { width: r.w, height: r.h, channels: 3 } }).jpeg({ quality: 84, mozjpeg: true, chromaSubsampling: "4:4:4" }).toFile(out);
}

async function duotone(file: string, out: string, mode: "day" | "night", maxW = 1000) {
  const r = await raw(sharp(file).rotate().resize({ width: maxW, withoutEnlargement: true }));
  const L = luminance(r);
  const sorted = Float32Array.from(L).sort();
  const lo = sorted[Math.floor(L.length * 0.02)], hi = sorted[Math.floor(L.length * 0.98)];
  const stops: [number, RGB][] =
    mode === "day"
      ? [[0, [30, 52, 200]], [0.45, C.cobalt], [1, C.marble]]
      : [[0, [14, 18, 34]], [0.45, C.abyss], [0.8, C.cobalt], [1, hex("#9FB4FF")]];
  const rand = rng(1337);
  const px = Buffer.alloc(r.w * r.h * 3);
  for (let i = 0; i < L.length; i++) {
    let t = clamp01((L[i] - lo) / (hi - lo || 1));
    t = clamp01(t + (rand() - 0.5) * 0.1);
    const c = mapStops(t, stops);
    px[i * 3] = c[0];
    px[i * 3 + 1] = c[1];
    px[i * 3 + 2] = c[2];
  }
  await sharp(px, { raw: { width: r.w, height: r.h, channels: 3 } }).jpeg({ quality: 84, mozjpeg: true }).toFile(out);
}

async function processPhotos() {
  fs.mkdirSync(OUT_PHOTO, { recursive: true });
  const keepFiles = new Set<string>();
  for (const p of photos) {
    if (!p.consent) {
      console.log(`photo ${p.id}: no consent, skipped`);
      continue;
    }
    const src = path.join(PUB, p.file);
    if (!fs.existsSync(src)) {
      console.log(`photo ${p.id}: no file, skipped`);
      continue;
    }
    const outFile = path.join(OUT_PHOTO, `${p.id}.jpg`);
    // 2x of the display caps: photos 420 px, screenshots 360 px.
    await colourPhoto(src, outFile, p.screenshot ? 720 : 840);
    keepFiles.add(`${p.id}.jpg`);
    if (p.treatment === "duotone") {
      for (const mode of ["day", "night"] as const) {
        await duotone(src, path.join(OUT_PHOTO, `${p.id}-${mode}.jpg`), mode);
        keepFiles.add(`${p.id}-${mode}.jpg`);
      }
    }
    const tiny = await sharp(outFile).resize(24).blur(1).jpeg({ quality: 40 }).toBuffer();
    fs.writeFileSync(path.join(OUT_PHOTO, `${p.id}-blur.txt`), `data:image/jpeg;base64,${tiny.toString("base64")}`);
    keepFiles.add(`${p.id}-blur.txt`);
    console.log(`photo ${p.id}`);
  }
  // Remove outputs of photos that are no longer listed or consented.
  for (const f of fs.readdirSync(OUT_PHOTO)) if (!keepFiles.has(f)) fs.rmSync(path.join(OUT_PHOTO, f));
}

// ---------------------------------------------------------------- textures

/** The one dither texture: a Bayer 4×4 screen of the temple band, for faint background use. */
async function processTexture() {
  fs.mkdirSync(OUT_TEX, { recursive: true });
  const file = path.join(SRC, "temple-band.jpg");
  if (!fs.existsSync(file)) return;
  const r = await raw(sharp(file).greyscale(), 900, 500);
  const L = luminance(r);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const buf = Buffer.alloc(r.w * r.h * 4);
  for (let y = 0; y < r.h; y++)
    for (let x = 0; x < r.w; x++) {
      const i = y * r.w + x;
      const ink = L[i] < B4[(y % 4) * 4 + (x % 4)] * 0.9;
      buf[i * 4 + 3] = ink ? 255 : 0;
    }
  await sharp(buf, { raw: { width: r.w, height: r.h, channels: 4 } }).webp({ lossless: true, effort: 6 }).toFile(path.join(OUT_TEX, "dither-temple.webp"));
  console.log("texture dither-temple");
}

// ---------------------------------------------------------------- manifest

type Manifest = { assets: Record<string, Record<string, unknown>> };
function setFiles(m: Manifest, p: Pick, mode: "day" | "night", files: Record<string, string>) {
  const a = (m.assets[p.key] ??= {});
  a.key = p.key;
  a.kind = p.kind;
  a.alt = p.alt;
  a[mode] = files;
}
function setSize(m: Manifest, p: Pick, width: number, height: number) {
  m.assets[p.key].width = width;
  m.assets[p.key].height = height;
}

async function processArt(keys: string[]) {
  fs.mkdirSync(OUT_ART, { recursive: true });
  const picks: Pick[] = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts", "asset-picks.json"), "utf8"));
  const manifest: Manifest = fs.existsSync(MANIFEST) && keys.length ? JSON.parse(fs.readFileSync(MANIFEST, "utf8")) : { assets: {} };
  const sil: Record<string, { w: number; h: number; d: string; source: string }> =
    fs.existsSync(SILHOUETTES) && keys.length ? JSON.parse(fs.readFileSync(SILHOUETTES, "utf8")) : {};
  for (const p of picks) {
    if (keys.length && !keys.includes(p.key)) continue;
    if (!fs.existsSync(sourceOf(p))) {
      console.warn(`missing ${path.relative(ROOT, sourceOf(p))}; run pnpm assets:fetch`);
      continue;
    }
    const t0 = Date.now();
    if (p.kind === "statue" || p.kind === "artefact") await processStatue(p, manifest);
    else if (p.kind === "engraving") await processEngraving(p, manifest);
    else if (p.kind === "cloud") await processCloud(p, manifest);
    else if (p.kind === "silhouette") await processSilhouettes(p, sil);
    if (p.kind !== "silhouette") console.log(`art ${p.key} (${p.kind}) ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  }
  fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");
  fs.writeFileSync(SILHOUETTES, JSON.stringify(sil, null, 1) + "\n");
}

// ---------------------------------------------------------------- logos

/**
 * Experience logos (BRIEF-v2 section 9). Originals live in assets-src/logos/ (sources in
 * public/images/logos/SOURCES.md). Each logo gets a colour file, shown on hover, and a
 * mono mask whose alpha follows the ink, so inner details (the IIT shield, the BCS block)
 * survive as cut-outs. The site tints the mask obsidian in Day and white in Night.
 */
type LogoSrc = { key: string; name: string; file: string; fill?: string; ink?: "dark" | "alpha" | "ground"; darkenGrey?: boolean };
const LOGOS: LogoSrc[] = [
  { key: "opti5", name: "Opti5 Labs", file: "opti5.png", ink: "alpha", darkenGrey: true },
  { key: "quantlib", name: "QuantLib", file: "quantlib.jpg", ink: "dark" },
  { key: "ollama", name: "Ollama", file: "ollama.svg", fill: "#000000" },
  { key: "kubernetes", name: "Kubernetes", file: "kubernetes.svg", fill: "#326CE5" },
  { key: "arrow", name: "Apache Arrow", file: "arrow.svg", fill: "#000000" },
  { key: "lyceum", name: "Lyceum International School", file: "lyceum.png", ink: "dark" },
  { key: "ieee", name: "IEEE", file: "ieee.svg", fill: "#00629B" },
  { key: "ieee-sb", name: "IEEE Student Branch of IIT", file: "../../public/images/logos/SB.webp", ink: "alpha" },
  { key: "ieee-ras", name: "IEEE Robotics and Automation Society of IIT", file: "../../public/images/logos/RAS.webp", ink: "alpha" },
  { key: "iit", name: "Informatics Institute of Technology", file: "iit.png", ink: "dark" },
  { key: "westminster", name: "University of Westminster", file: "westminster.svg" },
  { key: "handshake", name: "Handshake", file: "handshake.svg", fill: "#000000" },
  { key: "bcs", name: "BCS, The Chartered Institute for IT", file: "bcs.png", ink: "dark" },
  // Supplied by Chanitha, both on a flat light ground that is keyed out.
  { key: "anphaema", name: "Anphaema International", file: "anphaema.jpg", ink: "ground" },
  { key: "scarlet", name: "Scarlet Fellows", file: "scarlet.png", ink: "ground" },
  // Certification issuers (Skills), shown in colour on white cards.
  { key: "google", name: "Google Cloud", file: "google.svg" },
  // The full lockups, with the names written out.
  { key: "microsoft", name: "Microsoft", file: "microsoft-wordmark.svg" },
  { key: "upenn", name: "University of Pennsylvania", file: "upenn-wordmark.svg" },
  // Rasterised from the Commons SVG, which is 335 KB of traced paths.
  { key: "vanderbilt", name: "Vanderbilt University", file: "vanderbilt.png", ink: "alpha" },
  { key: "duke", name: "Duke University", file: "duke.svg" },
  { key: "jhu", name: "Johns Hopkins University", file: "jhu.png", ink: "alpha" },
];

/**
 * Keys out a flat ground: the median colour of the border becomes transparent,
 * with a soft ramp by colour distance, and edge pixels are un-mixed from it so
 * no pale fringe remains.
 */
async function keyGround(src: string) {
  const { data, info } = await sharp(src).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const border: number[][] = [[], [], []];
  for (let x = 0; x < w; x++)
    for (const y of [0, 1, h - 2, h - 1]) for (let c = 0; c < 3; c++) border[c].push(data[(y * w + x) * 3 + c]);
  for (let y = 0; y < h; y++)
    for (const x of [0, 1, w - 2, w - 1]) for (let c = 0; c < 3; c++) border[c].push(data[(y * w + x) * 3 + c]);
  const bg = border.map((v) => v.sort((a, b) => a - b)[v.length >> 1]);
  const out = Buffer.alloc(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const r = data[i * 3], g = data[i * 3 + 1], b = data[i * 3 + 2];
    const d = Math.hypot(r - bg[0], g - bg[1], b - bg[2]);
    const a = clamp01((d - 16) / 60);
    if (a <= 0) continue;
    for (let c = 0; c < 3; c++) out[i * 4 + c] = Math.round(Math.min(255, Math.max(0, (data[i * 3 + c] - bg[c] * (1 - a)) / a)));
    out[i * 4 + 3] = Math.round(a * 255);
  }
  return sharp(out, { raw: { width: w, height: h, channels: 4 } }).png().toBuffer();
}
const LOGO_SRC = path.join(ROOT, "assets-src", "logos");
const OUT_LOGO = path.join(PUB, "images", "logos");
const LOGO_MANIFEST = path.join(ROOT, "content", "logos.json");

async function processLogos() {
  fs.mkdirSync(OUT_LOGO, { recursive: true });
  const out: Record<string, { name: string; colour: string; mono: string; w: number; h: number }> = {};
  for (const l of LOGOS) {
    const src = path.join(LOGO_SRC, l.file);
    if (!fs.existsSync(src)) {
      console.warn(`logo ${l.key}: missing ${src}`);
      continue;
    }
    if (l.file.endsWith(".svg")) {
      let svg = fs.readFileSync(src, "utf8").replace(/<title>[\s\S]*?<\/title>/, "");
      // Simple Icons ship without a fill; the RAS mark ships white for dark grounds.
      if (l.fill) svg = /fill="white"/.test(svg) ? svg.replace(/fill="white"/g, `fill="${l.fill}"`) : svg.replace("<svg ", `<svg fill="${l.fill}" `);
      fs.writeFileSync(path.join(OUT_LOGO, `${l.key}.svg`), svg);
      const m = await sharp(Buffer.from(svg), { density: 300 }).metadata();
      // An SVG is its own mask: only its alpha matters.
      out[l.key] = { name: l.name, colour: `/images/logos/${l.key}.svg`, mono: `/images/logos/${l.key}.svg`, w: m.width!, h: m.height! };
      console.log(`logo ${l.key} (svg)`);
      continue;
    }
    // Trim the margin, then cap at 192 px tall: 4x the largest display size.
    const input = l.ink === "ground" ? await keyGround(src) : src;
    const trimmed = await sharp(input).ensureAlpha().trim({ threshold: 12 }).toBuffer();
    const img = sharp(trimmed).resize({ height: 192, withoutEnlargement: true }).ensureAlpha();
    const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
    const n = info.width * info.height;
    const colour = Buffer.from(data);
    const mono = Buffer.alloc(n * 4);
    for (let i = 0; i < n; i++) {
      const R = data[i * 4], G = data[i * 4 + 1], B = data[i * 4 + 2], A = data[i * 4 + 3] / 255;
      const lum = (0.2126 * R + 0.7152 * G + 0.0722 * B) / 255;
      const sat = (Math.max(R, G, B) - Math.min(R, G, B)) / 255;
      // dark: ink is whatever is darker than the white ground. alpha: the shape is the ink.
      const ink = l.ink === "dark" ? A * clamp01((0.92 - lum) / 0.8) : A;
      mono[i * 4 + 3] = Math.round(ink * 255);
      if (l.ink === "dark" && !l.file.endsWith(".png")) {
        // A JPEG wordmark on white: make the ground transparent in the colour file too.
        colour[i * 4] = colour[i * 4 + 1] = colour[i * 4 + 2] = 17;
        colour[i * 4 + 3] = mono[i * 4 + 3];
      }
      if (l.darkenGrey && sat < 0.12) {
        // Pale grey lettering is drawn for dark grounds; on paper it needs to be dark.
        const v = Math.round(43 + (lum - 0.5) * 40);
        colour[i * 4] = colour[i * 4 + 1] = colour[i * 4 + 2] = Math.max(20, Math.min(90, v));
      }
    }
    const raw4 = { raw: { width: info.width, height: info.height, channels: 4 as const } };
    await sharp(colour, raw4).webp({ lossless: true, effort: 6 }).toFile(path.join(OUT_LOGO, `${l.key}.webp`));
    await sharp(mono, raw4).webp({ lossless: true, effort: 6 }).toFile(path.join(OUT_LOGO, `${l.key}-mono.webp`));
    out[l.key] = { name: l.name, colour: `/images/logos/${l.key}.webp`, mono: `/images/logos/${l.key}-mono.webp`, w: info.width, h: info.height };
    console.log(`logo ${l.key} (${info.width}x${info.height})`);
  }
  fs.writeFileSync(LOGO_MANIFEST, JSON.stringify(out, null, 2) + "\n");
}

const [only, ...rest] = process.argv.slice(2);
(async () => {
  if (!only || only === "art") await processArt(rest);
  if (!only || only === "photos") await processPhotos();
  if (!only || only === "photos" || only === "portrait") await processPortraitCrops();
  if (!only || only === "texture") await processTexture();
  if (!only || only === "logos") await processLogos();
})();
