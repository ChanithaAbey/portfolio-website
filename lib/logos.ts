import logoFiles from "@/content/logos.json";
import type { LogoKey } from "@/content/experience";

/**
 * Experience logos (BRIEF-v2 section 9). `mono` is a mask the site tints obsidian (Day)
 * or white (Night); `colour` fades in on hover. Organisations without a usable official
 * logo get a typographic monogram instead (listed in REVISION-2-NOTES.md).
 */
export type Logo =
  | { kind: "image"; key: LogoKey; name: string; colour: string; mono: string; w: number; h: number }
  | { kind: "monogram"; key: LogoKey; name: string; letters: string };

const MONOGRAMS: Partial<Record<LogoKey, { name: string; letters: string }>> = {
  anphaema: { name: "Anphaema International", letters: "AN" },
  scarlet: { name: "Scarlet Fellows", letters: "SF" },
};

const files = logoFiles as Record<string, { name: string; colour: string; mono: string; w: number; h: number }>;

export function getLogo(key: LogoKey): Logo {
  const f = files[key];
  if (f) return { kind: "image", key, ...f };
  const m = MONOGRAMS[key] ?? { name: key, letters: key.slice(0, 2).toUpperCase() };
  return { kind: "monogram", key, ...m };
}
