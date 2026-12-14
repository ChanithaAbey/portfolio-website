import { ImageResponse } from "next/og";
import fs from "node:fs";
import path from "node:path";
import { SiteOgCard, ogFonts } from "@/lib/og";

export const alt = "Chanitha Abeygunawardena: portrait and name in marble lettering on cobalt.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const { display, fonts } = await ogFonts();
  const portrait = fs.readFileSync(path.join(process.cwd(), "public", "images", "generated", "photos", "portrait.jpg"));
  return new ImageResponse(<SiteOgCard display={display} portrait={`data:image/jpeg;base64,${portrait.toString("base64")}`} />, { ...size, fonts });
}
