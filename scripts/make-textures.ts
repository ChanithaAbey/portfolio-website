/**
 * Pre-renders the two noise textures (BRIEF 4.5) from their SVG filters to PNG
 * tiles, so the browser never runs an feTurbulence filter at paint time.
 *
 *   pnpm assets:textures
 *
 * Writes public/images/grain.png (fixed overlay) and public/images/paper.png
 * (Day paper veins). Each keeps its alpha; globals.css sets the tile sizes.
 */
import path from "node:path";
import sharp from "sharp";

const OUT = path.join(process.cwd(), "public", "images");

const GRAIN = `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="220" height="220" filter="url(#n)"/></svg>`;

const PAPER = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><filter id="p"><feTurbulence type="fractalNoise" baseFrequency="0.035 0.012" numOctaves="4" seed="7"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1.4 1.1"/></filter><rect width="300" height="300" filter="url(#p)"/></svg>`;

async function tile(svg: string, file: string, colours: number) {
  const info = await sharp(Buffer.from(svg))
    .png({ palette: true, colours, compressionLevel: 9, effort: 10, dither: 0 })
    .toFile(path.join(OUT, file));
  console.log(`${file}: ${info.width}x${info.height}, ${(info.size / 1024).toFixed(1)} KB`);
}

async function main() {
  await tile(GRAIN, "grain.png", 16);
  await tile(PAPER, "paper.png", 16);
}

main();
