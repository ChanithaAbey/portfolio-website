/**
 * Build-time image processing (BRIEF 8). Run after fetch-assets:
 *
 *   pnpm assets:process
 *
 * Museum art (assets-src/met/*.jpg, settings in scripts/asset-picks.json)
 *   statue     → Bayer 4×4 ordered dither, 2 px cells, ink on transparent (day: cobalt, night: aegean)
 *                + a full-colour crop for the cursor reveal
 *   engraving  → ink line art: alpha = darkness (day: cobalt, multiplied; night: marble, screened)
 * Project covers (public/images/projects/<slug>.*)
 *   screenshot → Floyd-Steinberg dither, 2 px cells (day: cobalt on marble, night: aegean on obsidian)
 *   with face  → cobalt duotone JPG instead (faces of real people are never dithered)
 * Personal photos (content/photos.ts)
 *   → the LinkedIn-banner duotone: greyscale, shadows to cobalt, highlights to marble,
 *     lifted blacks, ~47% noise, ~29% paper texture; plus a tiny blurred placeholder
 * Press clippings (content/press.ts) → round-dot halftone at 45°, cobalt on marble
 *
 * Masters are written as PNG/JPG; next/image serves AVIF/WebP where it is used.
 */
import fs from "node:fs";
import path from "node:path";
import sharp, { type Sharp } from "sharp";
import { photos } from "../content/photos";
import { projects } from "../content/projects";
import { press } from "../content/press";

const ROOT = process.cwd();
const PUB = path.join(ROOT, "public");
const OUT_ART = path.join(PUB, "images", "generated", "art");
const OUT_PROJ = path.join(PUB, "images", "generated", "projects");
const OUT_PHOTO = path.join(PUB, "images", "generated", "photos");
const OUT_PRESS = path.join(PUB, "images", "generated", "press");
const MANIFEST = path.join(ROOT, "content", "assets.manifest.json");

type RGB = [number, number, number];
const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const C = {
  marble: hex("#F6F5F1"),
  cobalt: hex("#1E3FE6"),
  aegean: hex("#15A4E0"),
  obsidian: hex("#0B0C10"),
  abyss: hex("#0A1440"),
};

type Grey = { data: Float32Array; w: number; h: number };

async function toGrey(img: Sharp, w?: number, h?: number): Promise<Grey> {
  const pipeline = img.clone().flatten({ background: "#ffffff" }).greyscale();
  const resized = w ? pipeline.resize(w, h ?? null, { fit: h ? "fill" : "inside", kernel: "lanczos3" }) : pipeline;
  const { data, info } = await resized.raw().toBuffer({ resolveWithObject: true });
  const out = new Float32Array(info.width * info.height);
  for (let i = 0; i < out.length; i++) out[i] = data[i * info.channels] / 255;
  return { data: out, w: info.width, h: info.height };
}

/** Contrast lift: stretch 2nd..98th percentile to 0..1, then a gentle S-curve. */
function lift(g: Grey, gamma = 1) {
  const sorted = Float32Array.from(g.data).sort();
  const lo = sorted[Math.floor(sorted.length * 0.02)];
  const hi = sorted[Math.floor(sorted.length * 0.98)];
  const span = Math.max(0.05, hi - lo);
  for (let i = 0; i < g.data.length; i++) {
    let v = Math.min(1, Math.max(0, (g.data[i] - lo) / span));
    v = v * v * (3 - 2 * v); // smoothstep
    g.data[i] = Math.pow(v, gamma);
  }
  return g;
}

const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

/** 1 = ink, 0 = paper. */
function bayer(g: Grey): Uint8Array {
  const out = new Uint8Array(g.w * g.h);
  for (let y = 0; y < g.h; y++)
    for (let x = 0; x < g.w; x++) out[y * g.w + x] = g.data[y * g.w + x] < BAYER4[(y % 4) * 4 + (x % 4)] ? 1 : 0;
  return out;
}

function floydSteinberg(g: Grey): Uint8Array {
  const buf = Float32Array.from(g.data);
  const out = new Uint8Array(g.w * g.h);
  for (let y = 0; y < g.h; y++)
    for (let x = 0; x < g.w; x++) {
      const i = y * g.w + x;
      const old = buf[i];
      const nv = old < 0.5 ? 0 : 1;
      out[i] = nv ? 0 : 1;
      const err = old - nv;
      if (x + 1 < g.w) buf[i + 1] += (err * 7) / 16;
      if (y + 1 < g.h) {
        if (x > 0) buf[i + g.w - 1] += (err * 3) / 16;
        buf[i + g.w] += (err * 5) / 16;
        if (x + 1 < g.w) buf[i + g.w + 1] += err / 16;
      }
    }
  return out;
}

/** Two-tone PNG from a bit mask, upscaled by `cell` with nearest neighbour. paper=null → transparent. */
async function twoTone(bits: Uint8Array, w: number, h: number, ink: RGB, paper: RGB | null, cell: number, file: string, keep?: Uint8Array) {
  const W = w * cell;
  const H = h * cell;
  const px = Buffer.alloc(W * H * 4);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const si = Math.floor(y / cell) * w + Math.floor(x / cell);
      const o = (y * W + x) * 4;
      const outside = keep ? !keep[si] : false;
      if (bits[si] && !outside) {
        px[o] = ink[0];
        px[o + 1] = ink[1];
        px[o + 2] = ink[2];
        px[o + 3] = 255;
      } else if (paper && !outside) {
        px[o] = paper[0];
        px[o + 1] = paper[1];
        px[o + 2] = paper[2];
        px[o + 3] = 255;
      }
    }
  await sharp(px, { raw: { width: W, height: H, channels: 4 } }).png({ palette: true, colours: 4, compressionLevel: 9 }).toFile(file);
}

/** Ink line art: alpha follows darkness. */
async function inkArt(g: Grey, ink: RGB, file: string) {
  const px = Buffer.alloc(g.w * g.h * 4);
  for (let i = 0; i < g.data.length; i++) {
    const dark = 1 - g.data[i];
    const a = Math.min(1, Math.max(0, (dark - 0.18) / 0.62));
    px[i * 4] = ink[0];
    px[i * 4 + 1] = ink[1];
    px[i * 4 + 2] = ink[2];
    px[i * 4 + 3] = Math.round(a * 255);
  }
  await sharp(px, { raw: { width: g.w, height: g.h, channels: 4 } }).png({ palette: true, colours: 12, compressionLevel: 9, effort: 10, dither: 0.3 }).toFile(file);
}

/**
 * Automatic cutout for museum photos on plain studio backgrounds: flood fill from
 * the border through pixels that change smoothly (gradient-tolerant). Returns a
 * mask (1 = subject) at the given size.
 */
async function cutoutMask(img: Sharp, w: number, h: number): Promise<Uint8Array> {
  const { data, info } = await img.clone().flatten({ background: "#fff" }).resize(w, h, { fit: "fill" }).blur(1.2).raw().toBuffer({ resolveWithObject: true });
  const ch = info.channels;
  const bg = new Uint8Array(w * h);
  const q: number[] = [];
  const push = (x: number, y: number) => {
    const i = y * w + x;
    if (!bg[i]) {
      bg[i] = 1;
      q.push(i);
    }
  };
  for (let x = 0; x < w; x++) {
    push(x, 0);
    push(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    push(0, y);
    push(w - 1, y);
  }
  const diff = (a: number, b: number) =>
    Math.abs(data[a * ch] - data[b * ch]) + Math.abs(data[a * ch + 1] - data[b * ch + 1]) + Math.abs(data[a * ch + 2] - data[b * ch + 2]);
  while (q.length) {
    const i = q.pop()!;
    const x = i % w;
    const y = (i / w) | 0;
    const nb = [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y > 0 ? i - w : -1, y < h - 1 ? i + w : -1];
    for (const n of nb) if (n >= 0 && !bg[n] && diff(i, n) < 9) push(n % w, (n / w) | 0);
  }
  const mask = new Uint8Array(w * h);
  for (let i = 0; i < mask.length; i++) mask[i] = bg[i] ? 0 : 1;
  return mask;
}

type Pick = {
  key: string;
  kind: "statue" | "engraving";
  width: number;
  crop?: [number, number, number, number];
  cutout?: boolean;
  /** Tone curve before dithering; below 1 lifts dark bronzes. */
  gamma?: number;
  alt: string;
};

async function cropped(file: string, crop?: [number, number, number, number]) {
  const img = sharp(file);
  const m = await img.metadata();
  if (!crop) return img;
  const [l, t, w, h] = crop;
  return img.extract({
    left: Math.round(l * m.width!),
    top: Math.round(t * m.height!),
    width: Math.round(Math.min(w, 1 - l) * m.width!),
    height: Math.round(Math.min(h, 1 - t) * m.height!),
  });
}

async function processArt() {
  fs.mkdirSync(OUT_ART, { recursive: true });
  const picks: Pick[] = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts", "asset-picks.json"), "utf8"));
  const manifest = JSON.parse(fs.readFileSync(MANIFEST, "utf8"));
  for (const p of picks) {
    const src = path.join(ROOT, "assets-src", "met", `${p.key}.jpg`);
    if (!fs.existsSync(src)) {
      console.warn(`missing ${src}; run pnpm assets:fetch`);
      continue;
    }
    const img = (await cropped(src, p.crop)).png();
    const buf = await img.toBuffer();
    const base = sharp(buf);
    const meta = await base.metadata();
    const cells = Math.round(p.width / 2);
    const rows = Math.round((cells * meta.height!) / meta.width!);
    const files: Record<string, string> = {};
    const rel = (f: string) => `/images/generated/art/${f}`;

    if (p.kind === "statue") {
      const g = lift(await toGrey(base, cells, rows), p.gamma ?? 0.9);
      const keep = p.cutout ? await cutoutMask(base, cells, rows) : undefined;
      const bits = bayer(g);
      await twoTone(bits, cells, rows, C.cobalt, null, 2, path.join(OUT_ART, `${p.key}-dither-day.png`), keep);
      await twoTone(bits, cells, rows, C.aegean, null, 2, path.join(OUT_ART, `${p.key}-dither-night.png`), keep);
      files.ditherDay = rel(`${p.key}-dither-day.png`);
      files.ditherNight = rel(`${p.key}-dither-night.png`);
    } else {
      const g = lift(await toGrey(base, p.width), 1.15);
      await inkArt(g, C.cobalt, path.join(OUT_ART, `${p.key}-ink-day.png`));
      await inkArt(g, C.marble, path.join(OUT_ART, `${p.key}-ink-night.png`));
      files.inkDay = rel(`${p.key}-ink-day.png`);
      files.inkNight = rel(`${p.key}-ink-night.png`);
    }
    // Full image for the reveal (and the footer's inverted line art).
    // Capped at 2000 px: it is a reveal layer or a footer band, never a hero.
    await base
      .clone()
      .resize({ width: Math.min(p.width * 2, 2000), withoutEnlargement: true })
      .greyscale() // shown through grayscale() or inverted, so colour would be wasted bytes
      .jpeg({ quality: 72, mozjpeg: true })
      .toFile(path.join(OUT_ART, `${p.key}-full.jpg`));
    files.mono = rel(`${p.key}-full.jpg`);

    const width = p.width;
    const height = Math.round((p.width * meta.height!) / meta.width!);
    manifest.assets[p.key] = { ...(manifest.assets[p.key] ?? {}), key: p.key, kind: p.kind, alt: p.alt, width, height, files };
    console.log(`art ${p.key} ${width}×${height}`);
  }
  fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");
}

/** Gradient map through colour stops (t in 0..1). */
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

// Deterministic noise so re-runs produce identical files.
function rng(seed: number) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

/** The banner duotone. */
async function duotone(file: string, out: string, mode: "day" | "night", maxW = 1600, grain = true, quality = 86) {
  const base = sharp(file).rotate();
  const g = await toGrey(base.clone().resize({ width: maxW, withoutEnlargement: true }));
  lift(g, 1);
  const stops: [number, RGB][] =
    mode === "day"
      ? [
          [0, [30, 52, 200]], // lifted cobalt shadows
          [0.45, C.cobalt],
          [1, C.marble],
        ]
      : [
          [0, [14, 18, 34]], // lifted obsidian
          [0.45, C.abyss],
          [0.8, C.cobalt],
          [1, C.aegean],
        ];
  const rand = rng(1337);
  const px = Buffer.alloc(g.w * g.h * 3);
  for (let y = 0; y < g.h; y++)
    for (let x = 0; x < g.w; x++) {
      const i = y * g.w + x;
      let t = g.data[i];
      if (grain) {
        // ~47% noise in an overlay-like blend, then ~29% low-frequency paper.
        const n = rand() - 0.5;
        t = t + n * 0.47 * (t < 0.5 ? 2 * t : 2 * (1 - t)) * 0.5;
        const paper = Math.sin(x * 0.031 + Math.sin(y * 0.017) * 3) * Math.cos(y * 0.023 + Math.sin(x * 0.011) * 2);
        t = t + paper * 0.29 * 0.06;
      }
      t = Math.min(1, Math.max(0, t));
      const [r, gg, b] = mapStops(t, stops);
      px[i * 3] = r;
      px[i * 3 + 1] = gg;
      px[i * 3 + 2] = b;
    }
  // Photos keep full chroma (grain and fine duotone edges); project covers can use 4:2:0.
  await sharp(px, { raw: { width: g.w, height: g.h, channels: 3 } })
    .jpeg({ quality, mozjpeg: true, chromaSubsampling: quality >= 86 ? "4:4:4" : "4:2:0" })
    .toFile(out);
}

async function processProjects() {
  fs.mkdirSync(OUT_PROJ, { recursive: true });
  for (const p of projects) {
    const src = path.join(PUB, p.cover.src);
    if (!fs.existsSync(src)) continue;
    const day = path.join(OUT_PROJ, `${p.slug}-day.png`);
    const night = path.join(OUT_PROJ, `${p.slug}-night.png`);
    // Only one format per slug may exist; ProjectImage picks whichever is there.
    for (const f of [day, night, day.replace(".png", ".jpg"), night.replace(".png", ".jpg")]) fs.rmSync(f, { force: true });
    if (p.cover.hasFace) {
      // Never dither faces: cobalt duotone instead, as JPG (continuous tone).
      await duotone(src, day.replace(".png", ".jpg"), "day", 1280, false, 80);
      await duotone(src, night.replace(".png", ".jpg"), "night", 1280, false, 80);
    } else {
      const img = sharp(src);
      const m = await img.metadata();
      const cells = Math.min(640, Math.round(m.width! / 2));
      const g = lift(await toGrey(img, cells), 1.1);
      const bits = floydSteinberg(g);
      await twoTone(bits, g.w, g.h, C.cobalt, C.marble, 2, day);
      await twoTone(bits, g.w, g.h, C.aegean, C.obsidian, 2, night);
    }
    console.log(`project ${p.slug}${p.cover.hasFace ? " (duotone)" : ""}`);
  }
}

async function processPhotos() {
  fs.mkdirSync(OUT_PHOTO, { recursive: true });
  // Only consented photos are processed: anything in public/ is deployed.
  // PREVIEW_ALL_PHOTOS=1 processes the rest for local review; a normal run deletes them again.
  const preview = process.env.PREVIEW_ALL_PHOTOS === "1";
  for (const p of photos) {
    if (!p.consent && !preview) {
      for (const suffix of ["-day.jpg", "-night.jpg", "-blur.txt"]) fs.rmSync(path.join(OUT_PHOTO, p.id + suffix), { force: true });
      console.log(`photo ${p.id}: no consent, skipped`);
      continue;
    }
    const src = path.join(PUB, p.file);
    if (!fs.existsSync(src)) {
      console.log(`photo ${p.id}: no file, skipped`);
      continue;
    }
    await duotone(src, path.join(OUT_PHOTO, `${p.id}-day.jpg`), "day");
    await duotone(src, path.join(OUT_PHOTO, `${p.id}-night.jpg`), "night");
    const tiny = await sharp(path.join(OUT_PHOTO, `${p.id}-day.jpg`)).resize(24).blur(1).jpeg({ quality: 40 }).toBuffer();
    fs.writeFileSync(path.join(OUT_PHOTO, `${p.id}-blur.txt`), `data:image/jpeg;base64,${tiny.toString("base64")}`);
    console.log(`photo ${p.id}`);
  }
}

/** Round-dot halftone, 45° screen, cobalt on marble. Press clippings only. */
async function processPress() {
  if (!press.length) return;
  fs.mkdirSync(OUT_PRESS, { recursive: true });
  for (const clip of press) {
    const src = path.join(PUB, clip.file);
    if (!fs.existsSync(src)) continue;
    const g = lift(await toGrey(sharp(src), 900), 1);
    const cell = 6;
    const W = g.w;
    const H = g.h;
    const px = Buffer.alloc(W * H * 3);
    const cos = Math.SQRT1_2;
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        // rotate into the 45° screen
        const u = (x * cos + y * cos) / cell;
        const v = (-x * cos + y * cos) / cell;
        const cu = Math.floor(u) + 0.5;
        const cv = Math.floor(v) + 0.5;
        const cx = Math.round((cu * cos - cv * cos) * cell);
        const cy = Math.round((cu * cos + cv * cos) * cell);
        const sx = Math.min(W - 1, Math.max(0, cx));
        const sy = Math.min(H - 1, Math.max(0, cy));
        const dark = 1 - g.data[sy * W + sx];
        const r = Math.sqrt(dark) * 0.62;
        const d = Math.hypot(u - cu, v - cv);
        const c = d < r ? C.cobalt : C.marble;
        const o = (y * W + x) * 3;
        px[o] = c[0];
        px[o + 1] = c[1];
        px[o + 2] = c[2];
      }
    const name = path.basename(clip.file).replace(/\.\w+$/, "");
    await sharp(px, { raw: { width: W, height: H, channels: 3 } }).png({ palette: true, colours: 2 }).toFile(path.join(OUT_PRESS, `${name}.png`));
    console.log(`press ${name}`);
  }
}

const only = process.argv[2];
(async () => {
  if (!only || only === "art") await processArt();
  if (!only || only === "projects") await processProjects();
  if (!only || only === "photos") await processPhotos();
  if (!only || only === "press") await processPress();
})();
