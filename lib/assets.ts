import manifest from "@/content/assets.manifest.json";
import credits from "@/content/credits.json";
import silhouettes from "@/content/silhouettes.json";

/**
 * Public-domain and CC0 museum art, produced by scripts/fetch-assets.ts and
 * scripts/process-images.ts. Each entry has Day and Night variants at 1x and 2x;
 * the stored paths have no extension, and every one exists as .avif and .webp.
 */
export type ArtKind = "statue" | "artefact" | "engraving" | "cloud";

type Variant = { "1x": string; "2x": string };

export type ArtEntry = {
  key: string;
  kind: ArtKind;
  alt: string;
  width: number;
  height: number;
  day: Variant;
  night: Variant;
  /** Engravings: the horizontal band a phone ever shows, cut at full resolution. */
  phone?: Variant & { band: [number, number] };
};

export type Credit = {
  key: string;
  source: "met" | "commons" | "cma" | "aic" | "scan" | "original" | "supplied";
  id: number | string;
  title: string;
  artist: string;
  date: string;
  url: string;
  credit: string;
  licence: string;
};

export type Silhouette = { w: number; h: number; d: string; source: string };

const entries = (manifest as unknown as { assets: Record<string, ArtEntry> }).assets;
const creditList = (credits as { credits: Credit[] }).credits;

export function getArt(key: string): ArtEntry | null {
  return entries[key] ?? null;
}

export function getCredit(key: string): Credit | null {
  return creditList.find((c) => c.key === key) ?? null;
}

export function allCredits(): Credit[] {
  return creditList;
}

export function getSilhouette(name: string): Silhouette | null {
  return (silhouettes as Record<string, Silhouette>)[name] ?? null;
}

const SOURCE_NAME: Record<Credit["source"], string> = {
  met: "The Met",
  commons: "Wikimedia Commons",
  cma: "Cleveland Museum of Art",
  aic: "Art Institute of Chicago",
  scan: "3D scan",
  original: "Original",
  supplied: "Supplied, used with permission",
};

export function sourceName(c: Credit) {
  return SOURCE_NAME[c.source];
}

/** CSS image-set() for one theme: AVIF first, then WebP, each at 1x and 2x. */
export function imageSet(v: Variant) {
  const f = (p: string, ext: "avif" | "webp", d: string) => `url("/${p}.${ext}") type("image/${ext}") ${d}`;
  return `image-set(${f(v["1x"], "avif", "1x")}, ${f(v["2x"], "avif", "2x")}, ${f(v["1x"], "webp", "1x")}, ${f(v["2x"], "webp", "2x")})`;
}
