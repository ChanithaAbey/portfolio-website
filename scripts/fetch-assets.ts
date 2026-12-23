/**
 * Fetch public-domain and CC0 artwork (BRIEF-v2 section 9).
 *
 *   pnpm assets:fetch            download every pick in scripts/asset-picks.json
 *   pnpm assets:fetch athena     only the named keys
 *
 * Sources, each checked per object before anything is downloaded:
 *   met      The Met Open Access         isPublicDomain === true
 *   commons  Wikimedia Commons           LicenseShortName is Public domain, PDM or CC0
 *   cma      Cleveland Museum of Art     share_license_status === "CC0"
 *   aic      Art Institute of Chicago    is_public_domain === true
 *
 * A pick with the source `supplied` was given by Chanitha and has no online source:
 * its files are already in the repo. It is skipped here, and its credit, written by
 * hand, is kept.
 *
 * Working copies go to assets-src/art/{key}.jpg (long side capped by the pick's
 * `srcMax`, default 2400 px). Every accepted object is written to
 * content/credits.json with its title, artist, date, link and licence.
 *
 * Note: The Met's /v1/search was retired on 2026-10-01; discovery uses
 * /v1.1/search (paginated). Object lookups still use /v1/objects/{id}.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, "assets-src", "art");
const PICKS = path.join(ROOT, "scripts", "asset-picks.json");
const CREDITS = path.join(ROOT, "content", "credits.json");

type OnlineSource = "met" | "commons" | "cma" | "aic";
export type Source = OnlineSource | "supplied";

export type Pick = {
  key: string;
  source: Source;
  /** Met/CMA/AIC object id, or a Commons file title ("File:...jpg"). */
  id: number | string;
  kind: "statue" | "artefact" | "engraving" | "cloud" | "silhouette";
  alt: string;
  /** Long side of the working copy. */
  srcMax?: number;
  /** Met only: use additionalImages[n] instead of the primary image. */
  image?: number;
  /** Credit overrides, for Commons photos whose metadata names the file and photographer rather than the work. */
  title?: string;
  artist?: string;
  date?: string;
  credit?: string;
  [k: string]: unknown;
};

export type Credit = {
  key: string;
  source: Source;
  id: number | string;
  title: string;
  artist: string;
  date: string;
  url: string;
  credit: string;
  licence: string;
};

type Found = { image: string; credit: Omit<Credit, "key" | "source" | "id"> };

const UA = { "User-Agent": "portfolio-asset-script/2.0 (open-access image pipeline)" };
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** The site bans en and em dashes; museum date ranges keep a plain hyphen. */
const clean = (t: unknown) =>
  String(t ?? "")
    .replace(/<[^>]+>/g, "")
    .replace(/\s*[–—]\s*/g, "-")
    .replace(/\s+/g, " ")
    .trim();

async function getJSON<T>(url: string, tries = 4): Promise<T> {
  let last = "";
  for (let i = 0; i < tries; i++) {
    const res = await fetch(url, { headers: UA });
    if (res.ok) return (await res.json()) as T;
    last = `${res.status}`;
    await sleep(800 * (i + 1));
  }
  throw new Error(`GET ${url} failed (${last})`);
}

async function download(url: string): Promise<Buffer> {
  for (let i = 0; i < 4; i++) {
    const res = await fetch(url, { headers: UA });
    if (res.ok) return Buffer.from(await res.arrayBuffer());
    await sleep(1000 * (i + 1));
  }
  throw new Error(`download ${url} failed`);
}

async function met(p: Pick): Promise<Found | null> {
  const o = await getJSON<Record<string, unknown>>(`https://collectionapi.metmuseum.org/public/collection/v1/objects/${p.id}`);
  if (o.isPublicDomain !== true) return null;
  const extra = (o.additionalImages as string[] | undefined) ?? [];
  const image = p.image !== undefined ? extra[p.image] : (o.primaryImage as string) || (o.primaryImageSmall as string);
  if (!image) return null;
  return {
    image,
    credit: {
      title: clean(o.title),
      artist: clean(o.artistDisplayName),
      date: clean(o.objectDate),
      url: String(o.objectURL),
      credit: clean(o.creditLine),
      licence: "Public domain (The Met Open Access, CC0)",
    },
  };
}

const COMMONS_OK = /^(public domain|pd\b|pdm|cc0|cc-zero)/i;

async function commons(p: Pick): Promise<Found | null> {
  const q = new URLSearchParams({
    action: "query",
    format: "json",
    titles: String(p.id),
    prop: "imageinfo",
    iiprop: "url|extmetadata|size",
    iiurlwidth: String(p.srcMax ?? 2400),
  });
  const r = await getJSON<{ query: { pages: Record<string, { imageinfo?: Record<string, unknown>[] }> } }>(
    `https://commons.wikimedia.org/w/api.php?${q}`,
  );
  const page = Object.values(r.query.pages)[0];
  const ii = page?.imageinfo?.[0] as { url: string; thumburl?: string; width: number; descriptionurl: string; extmetadata: Record<string, { value: string }> } | undefined;
  if (!ii) return null;
  const m = ii.extmetadata ?? {};
  const licence = clean(m.LicenseShortName?.value);
  if (!COMMONS_OK.test(licence)) return null;
  const want = p.srcMax ?? 2400;
  return {
    image: ii.width > want && ii.thumburl ? ii.thumburl : ii.url,
    credit: {
      title: clean(m.ObjectName?.value) || String(p.id).replace(/^File:/, "").replace(/\.\w+$/, ""),
      artist: clean(m.Artist?.value).slice(0, 120),
      // Commons dates can carry a Wikidata template ("1861date QS:P571,...") or a time of day.
      date: clean(m.DateTimeOriginal?.value)
        .replace(/date QS:.*$/, "")
        .replace(/\s+\d{1,2}:\d{2}(:\d{2})?$/, "")
        .trim()
        .slice(0, 40),
      url: ii.descriptionurl,
      credit: clean(m.Credit?.value).slice(0, 160) || "Wikimedia Commons",
      licence: `${licence} (Wikimedia Commons)`,
    },
  };
}

async function cma(p: Pick): Promise<Found | null> {
  const r = await getJSON<{ data: Record<string, unknown> }>(`https://openaccess-api.clevelandart.org/api/artworks/${p.id}`);
  const o = r.data;
  if (o.share_license_status !== "CC0") return null;
  const images = o.images as Record<string, { url: string }> | undefined;
  const image = images?.print?.url ?? images?.web?.url;
  if (!image) return null;
  const creators = (o.creators as { description: string }[] | undefined) ?? [];
  return {
    image,
    credit: {
      title: clean(o.title),
      artist: clean(creators[0]?.description),
      date: clean(o.creation_date),
      url: String(o.url),
      credit: clean(o.creditline),
      licence: "CC0 (Cleveland Museum of Art Open Access)",
    },
  };
}

async function aic(p: Pick): Promise<Found | null> {
  const r = await getJSON<{ data: Record<string, unknown> }>(
    `https://api.artic.edu/api/v1/artworks/${p.id}?fields=id,title,image_id,is_public_domain,date_display,artist_display,credit_line`,
  );
  const o = r.data;
  if (o.is_public_domain !== true || !o.image_id) return null;
  return {
    image: `https://www.artic.edu/iiif/2/${o.image_id}/full/1686,/0/default.jpg`,
    credit: {
      title: clean(o.title),
      artist: clean(o.artist_display).split("\n")[0],
      date: clean(o.date_display),
      url: `https://www.artic.edu/artworks/${o.id}`,
      credit: clean(o.credit_line),
      licence: "CC0 (Art Institute of Chicago)",
    },
  };
}

const lookup: Record<OnlineSource, (p: Pick) => Promise<Found | null>> = { met, commons, cma, aic };

async function main() {
  const only = new Set(process.argv.slice(2));
  const picks: Pick[] = JSON.parse(fs.readFileSync(PICKS, "utf8"));
  fs.mkdirSync(SRC_DIR, { recursive: true });
  const previous: Credit[] = fs.existsSync(CREDITS) ? (JSON.parse(fs.readFileSync(CREDITS, "utf8")).credits ?? []) : [];
  const credits: Credit[] = [];

  for (const p of picks) {
    if (p.source === "supplied" || (only.size && !only.has(p.key))) {
      const prev = previous.find((c) => c.key === p.key);
      if (prev) credits.push(prev);
      continue;
    }
    const found = await lookup[p.source](p);
    if (!found) {
      console.warn(`SKIP ${p.key}: ${p.source} ${p.id} is not public domain or CC0, or has no image`);
      continue;
    }
    const out = path.join(SRC_DIR, `${p.key}.jpg`);
    if (!fs.existsSync(out)) {
      const buf = await download(found.image);
      const max = p.srcMax ?? 2400;
      await sharp(buf).rotate().resize({ width: max, height: max, fit: "inside", withoutEnlargement: true }).jpeg({ quality: 88, mozjpeg: true }).toFile(out);
      console.log(`downloaded ${p.key} (${p.source} ${p.id})`);
    }
    const over = { ...(p.title && { title: p.title }), ...(p.artist && { artist: p.artist }), ...(p.date && { date: p.date }), ...(p.credit && { credit: p.credit }) };
    credits.push({ key: p.key, source: p.source, id: p.id, ...found.credit, ...over });
    await sleep(250);
  }
  // Credits added by hand for things that are not museum picks (the 3D scans, scripts/make-3d.ts) are kept.
  for (const c of previous) if (!(c.source in lookup)) credits.push(c);
  // Silhouettes are traced shapes; they share a source object with other picks, so list each object once.
  const seen = new Set<string>();
  const unique = credits.filter((c) => {
    const k = `${c.source}:${c.id}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  fs.writeFileSync(CREDITS, JSON.stringify({ credits: unique }, null, 2) + "\n");
  console.log(`credits: ${unique.length}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
