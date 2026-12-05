/**
 * ASCII bust of Apollo for the Instruments section (BRIEF 5.8).
 *
 *   pnpm assets:ascii
 *
 * The characters are not a generic ramp: they are the added code lines of
 * Chanitha's merged QuantLib fix (assets-src/quantlib-2739.diff), read in order.
 * The figure's silhouette is found by flood-filling the paper from the edges.
 * Inside it, dark engraved lines take the next "heavy" code character (letters,
 * digits, brackets) and pale marble takes the next "light" one (punctuation
 * such as . , : ; - = from the same code). The paper stays blank.
 * Output: content/ascii-apollo.txt
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const SRC = path.join(ROOT, "assets-src", "met", "apollo.jpg");
const DIFF = path.join(ROOT, "assets-src", "quantlib-2739.diff");
const OUT = path.join(ROOT, "content", "ascii-apollo.txt");
const COLS = 60;
const CHAR_ASPECT = 0.5; // monospace cells are about twice as tall as wide
/** Head and shoulders of the Apollo Belvedere engraving, as fractions of the source. */
const BUST: [number, number, number, number] = [0.33, 0.02, 0.31, 0.22];

function codeStream(): string {
  return fs
    .readFileSync(DIFF, "utf8")
    .split(/\r?\n/)
    .filter((l) => l.startsWith("+") && !l.startsWith("+++"))
    .map((l) => l.slice(1).trim())
    .filter((l) => l && !l.startsWith("//") && !l.startsWith("*") && !l.startsWith("/*"))
    .join("")
    .replace(/\s+/g, "");
}

const LIGHT = new Set([...".,:;-_='`^~\"'"]);

async function main() {
  const code = [...codeStream()];
  const heavy = code.filter((c) => !LIGHT.has(c));
  const light = code.filter((c) => LIGHT.has(c));
  if (!heavy.length || !light.length) throw new Error("not enough code characters in the diff");

  const m = await sharp(SRC).metadata();
  const [l, t, w, h] = BUST;
  const crop = await sharp(SRC)
    .extract({ left: Math.round(l * m.width!), top: Math.round(t * m.height!), width: Math.round(w * m.width!), height: Math.round(h * m.height!) })
    .greyscale()
    .png()
    .toBuffer();
  const meta = await sharp(crop).metadata();
  const rows = Math.round((COLS * meta.height! * CHAR_ASPECT) / meta.width!);

  // Silhouette: flood fill the paper on a larger, blurred copy, then downsample.
  const S = 4;
  const W = COLS * S;
  const H = rows * S;
  const big = await sharp(crop).resize(W, H, { fit: "fill" }).blur(2.5).extractChannel(0).raw().toBuffer();
  const bg = new Uint8Array(W * H);
  const stack: number[] = [];
  const seed = (i: number) => {
    if (!bg[i]) {
      bg[i] = 1;
      stack.push(i);
    }
  };
  for (let x = 0; x < W; x++) seed(x);
  for (let y = 0; y < H; y++) {
    seed(y * W);
    seed(y * W + W - 1);
  }
  const paper = big[0];
  while (stack.length) {
    const i = stack.pop()!;
    const x = i % W;
    const y = (i / W) | 0;
    for (const n of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, y > 0 ? i - W : -1, y < H - 1 ? i + W : -1])
      if (n >= 0 && !bg[n] && Math.abs(big[n] - big[i]) < 3 && Math.abs(big[n] - paper) < 40) seed(n);
  }
  // A cell counts as figure when most of its sub-pixels are figure.
  const tone = await sharp(crop).normalise().resize(COLS, rows, { fit: "fill" }).extractChannel(0).raw().toBuffer();

  let hi = 0;
  let li = 0;
  const out: string[] = [];
  for (let y = 0; y < rows; y++) {
    let row = "";
    for (let x = 0; x < COLS; x++) {
      let fig = 0;
      for (let dy = 0; dy < S; dy++) for (let dx = 0; dx < S; dx++) fig += bg[(y * S + dy) * W + x * S + dx] ? 0 : 1;
      if (fig < (S * S) / 2) {
        row += " ";
        continue;
      }
      const v = tone[y * COLS + x] / 255;
      row += v < 0.38 ? heavy[hi++ % heavy.length] : light[li++ % light.length];
    }
    out.push(row.replace(/\s+$/, ""));
  }
  while (out.length && !out[0].trim()) out.shift();
  while (out.length && !out[out.length - 1].trim()) out.pop();
  fs.writeFileSync(OUT, out.join("\n") + "\n");
  console.log(`ascii-apollo: ${COLS}×${out.length}, ${hi} heavy and ${li} light code characters`);
}

main();
