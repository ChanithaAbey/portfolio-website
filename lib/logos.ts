import logoFiles from "@/content/logos.json";
import type { LogoKey } from "@/content/experience";

/**
 * Experience logos (BRIEF-v2 section 9). `mono` is a mask the site tints obsidian (Day)
 * or white (Night); `colour` fades in on hover. Every organisation now has a logo; a
 * typographic monogram remains only as a fallback for a key with no processed file.
 */
export type Logo =
  | { kind: "image"; key: LogoKey; name: string; colour: string; mono: string; w: number; h: number }
  | { kind: "monogram"; key: LogoKey; name: string; letters: string };

const files = logoFiles as Record<string, { name: string; colour: string; mono: string; w: number; h: number }>;

export function getLogo(key: LogoKey): Logo {
  const f = files[key];
  if (f) return { kind: "image", key, ...f };
  return { kind: "monogram", key, name: key, letters: key.slice(0, 2).toUpperCase() };
}
