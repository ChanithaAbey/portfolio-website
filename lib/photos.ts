import "server-only";
import fs from "node:fs";
import path from "node:path";
import { photos, type Photo } from "@/content/photos";

export type ResolvedPhoto = Photo & { day: string; night: string; blur?: string };

/**
 * Preview every photo in `next dev` with PREVIEW_ALL_PHOTOS=1, so Chanitha can
 * review them before setting consent. Never applies to production builds.
 */
const preview = process.env.NODE_ENV !== "production" && process.env.PREVIEW_ALL_PHOTOS === "1";

const pub = (p: string) => path.join(process.cwd(), "public", p);
const exists = (p: string) => {
  try {
    return fs.statSync(pub(p)).isFile();
  } catch {
    return false;
  }
};

/** Generated duotone variants live next to each other in /images/generated/photos/. */
function variants(p: Photo) {
  const base = `/images/generated/photos/${p.id}`;
  const blurFile = pub(`${base}-blur.txt`);
  let blur: string | undefined;
  try {
    blur = fs.readFileSync(blurFile, "utf8").trim();
  } catch {}
  return { day: `${base}-day.jpg`, night: `${base}-night.jpg`, blur };
}

/** Returns the photo only if consented (or previewing) and its files exist. Otherwise null: skip silently. */
export function getPhoto(id: string | undefined): ResolvedPhoto | null {
  if (!id) return null;
  const p = photos.find((x) => x.id === id);
  if (!p) return null;
  if (!p.consent && !preview) return null;
  if (!exists(p.file)) return null;
  const v = variants(p);
  if (!exists(v.day) || !exists(v.night)) return null;
  return { ...p, ...v };
}

export function getPhotos(ids: string[]): ResolvedPhoto[] {
  return ids.map(getPhoto).filter((x): x is ResolvedPhoto => x !== null);
}
