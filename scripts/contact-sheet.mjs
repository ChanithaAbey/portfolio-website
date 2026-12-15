// node scripts/contact-sheet.mjs <dir> <prefix> <out.png> [cols] [thumbWidth] [first] [last] [every]
// Lays screenshots <prefix>-NN.png out in a grid, each labelled with its number.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const [dir, prefix, out, cols = "6", tw = "180", first = "0", last = "999", every = "1"] = process.argv.slice(2);
const files = fs
  .readdirSync(dir)
  .filter((f) => f.startsWith(prefix + "-") && f.endsWith(".png"))
  .sort()
  .filter((f) => {
    const n = Number(f.slice(prefix.length + 1, -4));
    return n >= Number(first) && n <= Number(last) && (n - Number(first)) % Number(every) === 0;
  });
const w = Number(tw);
const meta = await sharp(path.join(dir, files[0])).metadata();
const h = Math.round((meta.height * w) / meta.width);
const c = Math.min(Number(cols), files.length);
const rows = Math.ceil(files.length / c);
const pad = 6;
const label = 18;
const tiles = await Promise.all(
  files.map(async (f, i) => {
    const img = await sharp(path.join(dir, f)).resize(w, h).toBuffer();
    const n = f.slice(prefix.length + 1, -4);
    const svg = Buffer.from(`<svg width="${w}" height="${label}"><rect width="100%" height="100%" fill="#fff"/><text x="4" y="13" font-family="Arial" font-size="12" fill="#000">${prefix} ${n}</text></svg>`);
    return [
      { input: svg, left: (i % c) * (w + pad), top: Math.floor(i / c) * (h + label + pad) },
      { input: img, left: (i % c) * (w + pad), top: Math.floor(i / c) * (h + label + pad) + label },
    ];
  }),
);
await sharp({ create: { width: c * (w + pad), height: rows * (h + label + pad), channels: 3, background: "#ddd" } })
  .composite(tiles.flat())
  .png()
  .toFile(out);
console.log(out, files.length, "frames");
