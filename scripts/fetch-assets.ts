/**
 * Fetch public-domain museum art from The Met Collection API (BRIEF 9.1).
 *
 *   pnpm assets:fetch                 download every pick in scripts/asset-picks.json
 *   pnpm assets:fetch --search "Nike" write a labelled contact sheet of candidates to .cache/search/
 *
 * Only objects with isPublicDomain === true are accepted. Each download records
 * title, artistDisplayName, objectDate, objectURL and creditLine in
 * content/credits.json and the object id in content/assets.manifest.json.
 *
 * Note: /public/collection/v1/search was retired on 2026-10-01; v1.1/search is
 * paginated with offset and limit.
 */
import fs from "node:fs";
import path from "node:path";
import sharp, { type OverlayOptions } from "sharp";

const API = "https://collectionapi.metmuseum.org/public/collection";
const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, "assets-src", "met");
const CACHE = path.join(ROOT, ".cache", "search");
const PICKS = path.join(ROOT, "scripts", "asset-picks.json");
const CREDITS = path.join(ROOT, "content", "credits.json");
const MANIFEST = path.join(ROOT, "content", "assets.manifest.json");

type MetObject = {
  objectID: number;
  isPublicDomain: boolean;
  primaryImage: string;
  primaryImageSmall: string;
  title: string;
  artistDisplayName: string;
  objectDate: string;
  objectURL: string;
  creditLine: string;
  classification?: string;
};

export type Pick = {
  key: string;
  objectID: number;
  kind: "statue" | "engraving";
  alt: string;
  /** Display width in CSS px; dithers use 2 px cells, so width / 2 cells across. */
  width: number;
  /** Crop as fractions of the source: [left, top, width, height]. */
  crop?: [number, number, number, number];
  /** Flood-fill the studio background away before dithering. */
  cutout?: boolean;
  /** Tone curve before dithering; below 1 lifts dark bronzes. */
  gamma?: number;
};

/** The site bans en and em dashes; museum date ranges keep a plain hyphen. */
const clean = (t: string) => (t ?? "").replace(/s*[–—]s*/g, "-").trim();

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function getJSON<T>(url: string, tries = 3): Promise<T> {
  for (let i = 0; i < tries; i++) {
    const res = await fetch(url, { headers: { "User-Agent": "portfolio-asset-script" } });
    if (res.ok) return (await res.json()) as T;
    await sleep(600 * (i + 1));
  }
  throw new Error(`GET ${url} failed`);
}

async function getObject(id: number) {
  return getJSON<MetObject>(`${API}/v1/objects/${id}`);
}

async function download(url: string): Promise<Buffer> {
  const res = await fetch(url, { headers: { "User-Agent": "portfolio-asset-script" } });
  if (!res.ok) throw new Error(`download ${url}: ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

async function search(term: string, limit = 24) {
  fs.mkdirSync(CACHE, { recursive: true });
  const q = encodeURIComponent(term);
  const r = await getJSON<{ total: number; objectIDs: number[] | null }>(
    `${API}/v1.1/search?hasImages=true&q=${q}&limit=${limit}&offset=0`,
  );
  const ids = r.objectIDs ?? [];
  const found: MetObject[] = [];
  for (const id of ids) {
    try {
      const o = await getObject(id);
      if (o.isPublicDomain && o.primaryImageSmall) found.push(o);
    } catch {}
    await sleep(80);
  }
  // Contact sheet: 4 columns of 260 px tiles, labelled with the object id.
  const tile = 260;
  const cols = 4;
  const rows = Math.ceil(found.length / cols) || 1;
  const comps: OverlayOptions[] = [];
  for (let i = 0; i < found.length; i++) {
    const o = found[i];
    try {
      const buf = await download(o.primaryImageSmall);
      const img = await sharp(buf).resize(tile, tile - 30, { fit: "contain", background: "#fff" }).png().toBuffer();
      const x = (i % cols) * tile;
      const y = Math.floor(i / cols) * tile;
      comps.push({ input: img, left: x, top: y });
      const label = Buffer.from(
        `<svg width="${tile}" height="30"><rect width="100%" height="100%" fill="#000"/><text x="6" y="20" font-family="monospace" font-size="15" fill="#fff">${o.objectID}</text></svg>`,
      );
      comps.push({ input: label, left: x, top: y + tile - 30 });
    } catch {}
  }
  const slug = term.replace(/[^a-z0-9]+/gi, "-").toLowerCase();
  await sharp({ create: { width: cols * tile, height: rows * tile, channels: 3, background: "#ddd" } })
    .composite(comps)
    .jpeg({ quality: 70 })
    .toFile(path.join(CACHE, `${slug}.jpg`));
  fs.writeFileSync(
    path.join(CACHE, `${slug}.json`),
    JSON.stringify(
      found.map((o) => ({ id: o.objectID, title: o.title, artist: o.artistDisplayName, date: o.objectDate, cls: o.classification })),
      null,
      2,
    ),
  );
  console.log(`${term}: ${found.length} public-domain results → .cache/search/${slug}.jpg`);
}

async function fetchPicks() {
  const picks: Pick[] = JSON.parse(fs.readFileSync(PICKS, "utf8"));
  fs.mkdirSync(SRC_DIR, { recursive: true });
  const credits: unknown[] = [];
  const manifest: { assets: Record<string, unknown> } = fs.existsSync(MANIFEST)
    ? JSON.parse(fs.readFileSync(MANIFEST, "utf8"))
    : { assets: {} };
  manifest.assets ??= {};

  for (const p of picks) {
    const o = await getObject(p.objectID);
    if (!o.isPublicDomain) {
      console.warn(`SKIP ${p.key}: object ${p.objectID} is not public domain`);
      continue;
    }
    const out = path.join(SRC_DIR, `${p.key}.jpg`);
    if (!fs.existsSync(out)) {
      const url = o.primaryImage || o.primaryImageSmall;
      const buf = await download(url);
      // Keep a 2000 px working copy: enough for every output, small enough for git.
      await sharp(buf).rotate().resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true }).jpeg({ quality: 88 }).toFile(out);
      console.log(`downloaded ${p.key} (${p.objectID})`);
    }
    credits.push({
      key: p.key,
      objectID: o.objectID,
      title: clean(o.title),
      artistDisplayName: clean(o.artistDisplayName),
      objectDate: clean(o.objectDate),
      objectURL: o.objectURL,
      creditLine: clean(o.creditLine),
      licence: "Public domain (The Met Open Access, CC0)",
    });
    const prev = (manifest.assets[p.key] as Record<string, unknown>) ?? {};
    manifest.assets[p.key] = { ...prev, key: p.key, kind: p.kind, objectID: o.objectID, source: "met", alt: p.alt };
    await sleep(150);
  }
  fs.writeFileSync(CREDITS, JSON.stringify({ credits }, null, 2) + "\n");
  fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");
  console.log(`credits: ${credits.length}`);
}

const args = process.argv.slice(2);
const si = args.indexOf("--search");
if (si >= 0) {
  const terms = args.slice(si + 1);
  (async () => {
    for (const t of terms) await search(t);
  })();
} else {
  fetchPicks();
}
