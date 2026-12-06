import "server-only";
import fs from "node:fs";
import path from "node:path";
import { photos, type Photo } from "@/content/photos";

/** `src` is the muted colour variant; `day` and `night` exist only for duotone photos. */
export type ResolvedPhoto = Photo & { src: string; day?: string; night?: string; blur?: string };

const pub = (p: string) => path.join(process.cwd(), "public", p);
const exists = (p: string) => {
  try {
    return fs.statSync(pub(p)).isFile();
  } catch {
    return false;
  }
};

/** Generated variants live next to each other in /images/generated/photos/ (pnpm assets:process photos). */
function variants(p: Photo) {
  const base = `/images/generated/photos/${p.id}`;
  let blur: string | undefined;
  try {
    blur = fs.readFileSync(pub(`${base}-blur.txt`), "utf8").trim();
  } catch {}
  const duo = p.treatment === "duotone" ? { day: `${base}-day.jpg`, night: `${base}-night.jpg` } : {};
  return { src: `${base}.jpg`, ...duo, blur };
}

/** Returns the photo only if consented and its generated file exists. Otherwise null: skip silently. */
export function getPhoto(id: string | undefined): ResolvedPhoto | null {
  if (!id) return null;
  const p = photos.find((x) => x.id === id);
  if (!p || !p.consent) return null;
  const v = variants(p);
  if (!exists(v.src)) return null;
  return { ...p, ...v };
}

export function getPhotos(ids: string[]): ResolvedPhoto[] {
  return ids.map(getPhoto).filter((x): x is ResolvedPhoto => x !== null);
}
