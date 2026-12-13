import { ImageResponse } from "next/og";
import { OgCard, ogFonts } from "@/lib/og";
import { undergraduateRole } from "@/content/profile";

export const alt = "Chanitha Abeygunawardena, software engineer. The name in marble lettering on cobalt with a four-point sparkle.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const { display, fonts } = await ogFonts();
  return new ImageResponse(<OgCard display={display} kicker={undergraduateRole} sub="Software engineering · Colombo · chanitha.com" />, { ...size, fonts });
}
