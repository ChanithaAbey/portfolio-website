import manifest from "@/content/assets.manifest.json";
import credits from "@/content/credits.json";

/** Public-domain museum art (statues and engravings), produced by scripts/fetch-assets.ts + process-images.ts. */
export type ArtKind = "statue" | "engraving";

export type ArtEntry = {
  key: string;
  kind: ArtKind;
  objectID: number;
  source: "met";
  alt: string;
  width: number;
  height: number;
  /** Generated variants, relative to /public. */
  files: {
    mono?: string;
    ditherDay?: string;
    ditherNight?: string;
    inkDay?: string;
    inkNight?: string;
    placeholder?: string;
  };
};

export type Credit = {
  key: string;
  objectID: number;
  title: string;
  artistDisplayName: string;
  objectDate: string;
  objectURL: string;
  creditLine: string;
  licence: string;
};

const entries = (manifest as { assets?: Record<string, ArtEntry> }).assets ?? {};

export function getArt(key: string): ArtEntry | null {
  return entries[key] ?? null;
}

export function getCredit(key: string): Credit | null {
  return ((credits as { credits?: Credit[] }).credits ?? []).find((c) => c.key === key) ?? null;
}

export function allCredits(): Credit[] {
  return (credits as { credits?: Credit[] }).credits ?? [];
}

/** "FIG. 00 / Title, date / The Met" */
export function figCaption(key: string, n: string) {
  const c = getCredit(key);
  if (!c) return null;
  const date = c.objectDate ? `, ${c.objectDate}` : "";
  return `FIG. ${n} / ${c.title}${date} / The Met`;
}
