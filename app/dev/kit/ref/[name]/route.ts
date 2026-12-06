import fs from "node:fs";
import path from "node:path";
import type { NextRequest } from "next/server";

/**
 * Development only: serves crops of references/reference-main.png for /dev/kit.
 * The reference is another designer's poster; it is never copied into public/
 * and this route answers 404 in production.
 */
const CROPS: Record<string, [number, number, number, number]> = {
  type: [870, 30, 640, 100],
  panel: [845, 150, 265, 90],
  callout: [860, 255, 125, 120],
  "medallion-mask": [978, 378, 130, 130],
  "medallion-kylix": [1266, 232, 125, 115],
  pedestal: [1085, 95, 210, 545],
  silhouettes: [1095, 465, 200, 180],
  tab: [850, 655, 300, 30],
  engraving: [840, 780, 700, 240],
  chevron: [855, 1055, 50, 50],
  contour: [1180, 600, 140, 100],
  "night-panel": [10, 150, 285, 90],
  "night-medallion": [452, 232, 125, 115],
  "night-pedestal": [268, 95, 210, 545],
  "night-engraving": [15, 780, 700, 240],
};

export async function GET(_req: NextRequest, ctx: RouteContext<"/dev/kit/ref/[name]">) {
  if (process.env.NODE_ENV === "production") return new Response("Not found", { status: 404 });
  const { name } = await ctx.params;
  const crop = CROPS[name];
  const file = path.join(process.cwd(), "references", "reference-main.png");
  if (!crop || !fs.existsSync(file)) return new Response("Not found", { status: 404 });
  const { default: sharp } = await import("sharp");
  const [left, top, width, height] = crop;
  const png = await sharp(file).extract({ left, top, width, height }).resize({ width: width * 2 }).png().toBuffer();
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png", "Cache-Control": "no-store" } });
}
