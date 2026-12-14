import "server-only";
import fs from "node:fs";
import path from "node:path";
import { parse as parseFont } from "opentype.js";
import { SPARKLE_PATH } from "@/components/ui/Sparkle";

/**
 * Shared pieces for build-time social images. Satori cannot read WOFF2, so the
 * shipped webfonts are decompressed here; the original Ruigslay files are
 * never needed (and never shipped).
 */
const COBALT = "#3752BE";
const MARBLE = "#F6F5F1";

async function sfnt(rel: string) {
  // Loaded on use, and the decoder alone: the images are drawn at build time, and
  // Cloudflare Workers refuse the Emscripten module if it is evaluated with the page.
  const { default: decompress } = await import("wawoff2/decompress");
  const out = await decompress(fs.readFileSync(path.join(process.cwd(), "public", "fonts", rel)));
  return Buffer.from(out);
}

export async function ogFonts() {
  // One at a time: the Emscripten WOFF2 decoder is not re-entrant.
  const display = await sfnt("ruigslay/Ruigslay.woff2");
  const sans = await sfnt("switzer/Switzer-Medium.woff2");
  return {
    display,
    sans,
    fonts: [
      { name: "Ruigslay", data: display.buffer.slice(display.byteOffset, display.byteOffset + display.byteLength) as ArrayBuffer, weight: 400 as const, style: "normal" as const },
      { name: "Switzer", data: sans.buffer.slice(sans.byteOffset, sans.byteOffset + sans.byteLength) as ArrayBuffer, weight: 500 as const, style: "normal" as const },
    ],
  };
}

/** Where the sparkle sits over the dotless i, measured from the font's advance widths. */
function sparkleX(display: Buffer, size: number) {
  const font = parseFont(display.buffer.slice(display.byteOffset, display.byteOffset + display.byteLength));
  const before = font.getAdvanceWidth("Chan", size, { kerning: true });
  const i = font.getAdvanceWidth("ı", size);
  return before + i / 2;
}

function OgLockup({ display, size, centred = false }: { display: Buffer; size: number; centred?: boolean }) {
  const sx = sparkleX(display, size);
  const spark = size * 0.27;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: centred ? "center" : "stretch" }}>
      <div style={{ display: "flex", position: "relative", fontFamily: "Ruigslay", fontSize: size, lineHeight: 0.9 }}>
        <span>Chanıtha</span>
        <svg
          width={spark}
          height={spark}
          viewBox="0 0 100 100"
          style={{ position: "absolute", left: sx - spark / 2, top: size * 0.9 - size * 0.78 - spark }}
        >
          <path d={SPARKLE_PATH} fill={MARBLE} />
        </svg>
      </div>
      <div style={{ display: "flex", fontFamily: "Ruigslay", fontSize: size * 0.4772, lineHeight: 1, marginTop: 6 }}>Abeygunawardena</div>
    </div>
  );
}

/** The case-study card, with its project name and result. */
export function OgCard({ display, kicker, sub }: { display: Buffer; kicker: string; sub?: string }) {
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: COBALT, color: MARBLE, padding: "64px 72px" }}>
      <OgLockup display={display} size={206} />
      <div style={{ display: "flex", flexDirection: "column", fontFamily: "Switzer", fontSize: 30 }}>
        <span>{kicker}</span>
        {sub ? <span style={{ fontSize: 24, opacity: 0.8, marginTop: 8 }}>{sub}</span> : null}
      </div>
    </div>
  );
}

export function SiteOgCard({ display, portrait }: { display: Buffer; portrait: string }) {
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", justifyContent: "center", background: COBALT, color: MARBLE }}>
      <div style={{ position: "absolute", top: 45, display: "flex", padding: "8px 8px 16px", background: MARBLE, boxShadow: "3px 8px 15px #172B79" }}>
        {/* Satori renders the treated portrait from the local asset pipeline. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={portrait} alt="" width={248} height={244} />
      </div>
      <div style={{ position: "absolute", top: 351, display: "flex" }}>
        <OgLockup display={display} size={122} centred />
      </div>
      <div style={{ position: "absolute", bottom: 38, display: "flex", fontFamily: "Switzer", fontSize: 23 }}>
        Software Engineer · Co-founder, Opti5 Labs · Mathematical Olympiad Medallist
      </div>
      <div style={{ position: "absolute", right: 28, top: 28, display: "flex", fontFamily: "Switzer", fontSize: 18 }}>
        chanitha.com
      </div>
    </div>
  );
}
