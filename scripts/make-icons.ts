/**
 * Site icons from the display face (BRIEF 3.3): the Ruigslay "C" with the
 * sparkle, cobalt on marble.
 *
 *   pnpm assets:icons
 *
 * Writes app/icon.svg, app/apple-icon.png (180 px) and app/favicon.ico (32 px).
 * The glyph is read from the shipped webfont (public/fonts/ruigslay/Ruigslay.woff2),
 * so the original font files never need to be in the repository.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { parse as parseFont } from "opentype.js";
import { decompress } from "wawoff2";
import { SPARKLE_PATH } from "../components/ui/Sparkle";

const ROOT = process.cwd();
const COBALT = "#1E3FE6";
const MARBLE = "#F6F5F1";

async function main() {
  const woff2 = fs.readFileSync(path.join(ROOT, "public", "fonts", "ruigslay", "Ruigslay.woff2"));
  const sfnt = Buffer.from(await decompress(woff2));
  const font = parseFont(sfnt.buffer.slice(sfnt.byteOffset, sfnt.byteOffset + sfnt.byteLength));

  // Lay the C out at a nominal size, then fit it into a 64-unit square with the sparkle top right.
  const glyph = font.charToGlyph("C");
  const size = 100;
  const p = glyph.getPath(0, 0, size);
  const bb = p.getBoundingBox();
  const gw = bb.x2 - bb.x1;
  const gh = bb.y2 - bb.y1;
  const box = 64;
  const pad = 7;
  const scale = (box - pad * 2) / Math.max(gw, gh);
  const tx = (box - gw * scale) / 2 - bb.x1 * scale - 2;
  const ty = (box - gh * scale) / 2 - bb.y1 * scale + 2;
  const d = p.toPathData(2);
  const spark = 15; // sparkle size in icon units

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${box} ${box}">
  <rect width="${box}" height="${box}" rx="12" fill="${MARBLE}"/>
  <g fill="${COBALT}">
    <path transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${scale.toFixed(4)})" d="${d}"/>
    <path transform="translate(${box - pad - spark} ${pad - 1}) scale(${spark / 100})" d="${SPARKLE_PATH}"/>
  </g>
</svg>
`;
  fs.writeFileSync(path.join(ROOT, "app", "icon.svg"), svg);
  await sharp(Buffer.from(svg)).resize(180, 180).png().toFile(path.join(ROOT, "app", "apple-icon.png"));

  // favicon.ico: a single 32 px PNG wrapped in an ICO container.
  const png = await sharp(Buffer.from(svg)).resize(32, 32).png().toBuffer();
  const header = Buffer.alloc(22);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(1, 4); // one image
  header.writeUInt8(32, 6); // width
  header.writeUInt8(32, 7); // height
  header.writeUInt8(0, 8); // palette
  header.writeUInt8(0, 9); // reserved
  header.writeUInt16LE(1, 10); // colour planes
  header.writeUInt16LE(32, 12); // bits per pixel
  header.writeUInt32LE(png.length, 14);
  header.writeUInt32LE(22, 18); // offset
  fs.writeFileSync(path.join(ROOT, "app", "favicon.ico"), Buffer.concat([header, png]));
  console.log("icons: app/icon.svg, app/apple-icon.png, app/favicon.ico");
}

main();
