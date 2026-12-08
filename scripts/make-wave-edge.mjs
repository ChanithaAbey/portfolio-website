/**
 * Writes public/images/wave-edge.svg: the edge of the sea that tops the blue
 * Achievements ground, where About gives way to it. A row of breaking waves in
 * the classical manner: a long back slope, a crest that curls over to the
 * right and hooks back under itself, a hollow beneath the lip, and a low
 * trough before the next one. Sizes vary a little so it reads as water, not
 * a pattern. A seamless tile, repeated across the edge and rolled along by
 * the scroll. Used as a CSS mask, so the page carries no path data.
 * Deterministic: same file every run.
 *
 *   node scripts/make-wave-edge.mjs
 */
import { writeFileSync } from "node:fs";

const W = 2400;
const H = 260;
const r = (n) => Math.round(n * 10) / 10;
/** A stable pseudo-random value in 0..1 for wave i. */
const rnd = (i) => {
  const s = Math.sin(i * 12.9898 + 4.1) * 43758.5453;
  return s - Math.floor(s);
};

/**
 * One wave, as cubic segments in a unit box: u along (0 to 1), v down from
 * the crest (0) to the trough (1). Starts and ends at the trough.
 */
const UNIT = [
  // The back slope, rising slowly then steeply to the crest.
  [[0.26, 0.97], [0.4, 0.08], [0.6, 0]],
  // Over the top and down the front of the lip.
  [[0.75, -0.04], [0.88, 0.1], [0.9, 0.32]],
  // The lip curls down and back: its tip points into the hollow.
  [[0.915, 0.48], [0.83, 0.6], [0.745, 0.52]],
  // Back up along the inside of the curl.
  [[0.79, 0.47], [0.81, 0.33], [0.755, 0.27]],
  // The hollow under the lip, then down the face.
  [[0.68, 0.22], [0.62, 0.5], [0.72, 0.74]],
  // Out to the next trough.
  [[0.79, 0.9], [0.9, 0.99], [1, 1]],
];

// One seamless tile: the wave lengths vary, then are scaled to fill the tile
// exactly, and every wave starts and ends on the trough line, so tiles join.
const COUNT = 11;
const lens = Array.from({ length: COUNT }, (_, i) => 190 + 90 * rnd(i));
const k = W / lens.reduce((a, b) => a + b, 0);
const base = H - 54; // trough line
let x = 0;
let d = "";
lens.forEach((l, i) => {
  const len = l * k;
  const amp = 120 + 70 * rnd(i + 31); // crest height above the trough
  const P = ([u, v]) => `${r(x + u * len)} ${r(base - amp + v * amp)}`;
  if (!d) d = `M${P([0, 1])}`;
  for (const [c1, c2, p] of UNIT) d += `C${P(c1)} ${P(c2)} ${P(p)}`;
  x += len;
});
d += `L${W} ${H}L0 ${H}Z`;
const i = COUNT;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><path d="${d}"/></svg>\n`;
writeFileSync(new URL("../public/images/wave-edge.svg", import.meta.url), svg);
console.log(`public/images/wave-edge.svg: ${i} waves, ${svg.length} bytes`);
