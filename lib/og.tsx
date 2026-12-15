import "server-only";
import fs from "node:fs";
import path from "node:path";
import { parse as parseFont } from "opentype.js";
import { SPARKLE_PATH } from "@/components/ui/Sparkle";
import { meanderBorder } from "@/lib/meander";

/**
 * Shared pieces for build-time social images. Satori cannot read WOFF2, so the
 * shipped webfonts are decompressed here; the original Ruigslay files are
 * never needed (and never shipped).
 */
/** The site's black (--obsidian) and the blue it uses on black (--cobalt-light, 7.6:1). */
const OBSIDIAN = "#0B0C10";
const COBALT_LIGHT = "#8C9EE6";
const MARBLE = "#F6F5F1";

async function sfnt(rel: string) {
  // Loaded on use, and the decoder alone: the images are drawn at build time, and
  // Cloudflare Workers refuse the Emscripten module if it is evaluated with the page.
  const { default: decompress } = await import("wawoff2/decompress");
  const out = await decompress(fs.readFileSync(path.join(process.cwd(), "public", "fonts", rel)));
  return Buffer.from(out);
}

const arrayBuffer = (b: Buffer) => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer;

/** The site's book serif as static TrueType (Satori reads neither WOFF2 nor variable fonts); never shipped. */
const serif = (file: string) => arrayBuffer(fs.readFileSync(path.join(process.cwd(), "assets-src", "fonts", file)));

/** The site card's fonts: the shared pair plus Newsreader for its subtitle line. */
export async function siteCardFonts() {
  const base = await ogFonts();
  return {
    ...base,
    fonts: [
      ...base.fonts,
      { name: "Newsreader", data: serif("Newsreader-Regular.ttf"), weight: 400 as const, style: "normal" as const },
    ],
  };
}

export async function ogFonts() {
  // One at a time: the Emscripten WOFF2 decoder is not re-entrant.
  const display = await sfnt("ruigslay/Ruigslay.woff2");
  const sans = await sfnt("switzer/Switzer-Medium.woff2");
  return {
    display,
    sans,
    fonts: [
      { name: "Ruigslay", data: arrayBuffer(display), weight: 400 as const, style: "normal" as const },
      { name: "Switzer", data: arrayBuffer(sans), weight: 500 as const, style: "normal" as const },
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

/**
 * The site's ground texture: the same contour tile as the page, in the light
 * cobalt the night theme draws it in. On black, faint marble lines read grey;
 * blue ones keep the card the site's colour.
 */
function contoursLayer() {
  const svg = fs
    .readFileSync(path.join(process.cwd(), "public", "images", "textures", "contours.svg"), "utf8")
    .replace('stroke="#000"', `stroke="${COBALT_LIGHT}" stroke-opacity="0.3"`);
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

/** A thin running meander along an edge, as on the site's thread. */
function MeanderBand({ top }: { top: number }) {
  const unit = 1.6;
  const periods = 70;
  const { d, width, height } = meanderBorder(periods, unit, 1, 1);
  return (
    <svg
      width={width + 2}
      height={height + 2}
      viewBox={`0 0 ${width + 2} ${height + 2}`}
      style={{ position: "absolute", top, left: (1200 - width - 2) / 2 }}
    >
      <path d={d} fill="none" stroke={MARBLE} strokeWidth={1.5} strokeLinecap="square" />
    </svg>
  );
}

const SUBTITLE = ["Software Engineer", "Co-founder, Opti5 Labs", "Mathematical Olympiad Medallist"];

/** Small capitals drawn by hand: Satori has no font-variant, so each word's first letter is full size. */
function SmallCaps({ font, size }: { font: string; size: number }) {
  const small = size * 0.76;
  const words = SUBTITLE.join(" · ").split(" ");
  return (
    <div style={{ display: "flex", alignItems: "baseline", fontFamily: font, letterSpacing: size * 0.11 }}>
      {words.map((word, i) => (
        <div key={i} style={{ display: "flex", alignItems: "baseline", marginRight: i < words.length - 1 ? size * 0.42 : 0 }}>
          {word === "·" ? (
            <span style={{ fontSize: size, color: COBALT_LIGHT }}>·</span>
          ) : (
            <span style={{ fontSize: size }}>{word[0].toUpperCase()}</span>
          )}
          {word.length > 1 ? <span style={{ fontSize: small }}>{word.slice(1).toUpperCase()}</span> : null}
        </div>
      ))}
    </div>
  );
}

/**
 * The site's share card: a pinned print and the lockup on the contour ground,
 * between two meander bands, on the site's black. The blue is kept for the
 * accents: the contour lines, the light behind the print, the separators and
 * the address. Face and full name stay inside the centred 630 px
 * square that WhatsApp shows; the subtitle and the corner mark may fall outside.
 */
export function SiteOgCard({ display, portrait }: { display: Buffer; portrait: string }) {
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", justifyContent: "center", background: OBSIDIAN, color: MARBLE }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={contoursLayer()} alt="" width={1200} height={1200} style={{ position: "absolute", top: -300, left: 0 }} />
      <MeanderBand top={16} />
      <MeanderBand top={630 - 16 - 14.8} />
      <div style={{ position: "absolute", top: 52, display: "flex", padding: "8px 8px 16px", background: MARBLE, boxShadow: "0 0 60px rgba(80, 108, 220, 0.7), 3px 8px 15px #000" }}>
        {/* Satori renders the treated portrait from the local asset pipeline. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={portrait} alt="" width={244} height={240} />
      </div>
      <div style={{ position: "absolute", top: 349, display: "flex" }}>
        <OgLockup display={display} size={122} centred />
      </div>
      <div style={{ position: "absolute", bottom: 46, display: "flex" }}>
        <SmallCaps font="Newsreader" size={22} />
      </div>
      <div style={{ position: "absolute", right: 44, top: 44, display: "flex", fontFamily: "Switzer", fontSize: 18, color: COBALT_LIGHT }}>
        chanitha.com
      </div>
    </div>
  );
}
