/**
 * Writes public/images/feather-edge.svg: the top edge of Contact's blue
 * ground, a fringe of feathers standing up like the plumes of a wing, with a
 * few loose ones above. The CSS uses it as a mask, so the page carries no
 * path data and the edge takes the ground's colour.
 *
 *   node scripts/make-feather-edge.mjs
 */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const W = 1600;
const H = 220;
const BASE = 176; // where the feathers' quills meet the solid ground

let seed = 23;
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const f = (n) => n.toFixed(1);

/**
 * One feather: a slim vane with a pointed tip, split barbs on either side,
 * and the quill as a slit down its middle (a hole, with the even-odd rule).
 */
function feather(x, y, h, w, rot, split) {
  const s1 = 0.3 + split * 0.25; // where the barbs split, as a share of the height
  const s2 = 0.55 + split * 0.2;
  const p = [
    `M0 ${f(-h)}`,
    `C${f(w * 0.7)} ${f(-h * 0.9)} ${f(w)} ${f(-h * 0.66)} ${f(w * 0.95)} ${f(-h * s2)}`,
    `L${f(w * 0.45)} ${f(-h * (s2 - 0.05))} L${f(w * 0.92)} ${f(-h * (s2 - 0.1))}`,
    `C${f(w * 0.86)} ${f(-h * 0.18)} ${f(w * 0.45)} ${f(-h * 0.02)} ${f(w * 0.12)} 0`,
    `L${f(-w * 0.12)} 0`,
    `C${f(-w * 0.5)} ${f(-h * 0.03)} ${f(-w * 0.92)} ${f(-h * 0.2)} ${f(-w * 0.9)} ${f(-h * s1)}`,
    `L${f(-w * 0.4)} ${f(-h * (s1 + 0.05))} L${f(-w * 0.94)} ${f(-h * (s1 + 0.1))}`,
    `C${f(-w)} ${f(-h * 0.7)} ${f(-w * 0.6)} ${f(-h * 0.92)} 0 ${f(-h)}Z`,
    // the quill
    `M-0.7 ${f(-h * 0.08)}L0.7 ${f(-h * 0.08)}L0.35 ${f(-h * 0.86)}L-0.35 ${f(-h * 0.86)}Z`,
  ].join("");
  return `<path fill-rule="evenodd" transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})" d="${p}"/>`;
}

const parts = [];
// Two rows leaning the same way, like the overlapping plumes of a wing: tall
// ones behind, shorter ones in front, so the edge is never a comb.
for (const row of [
  { n: 40, hMin: 110, hMax: 175, y: BASE + 8, w: 11, lean: 24 },
  { n: 52, hMin: 52, hMax: 104, y: BASE + 12, w: 9.5, lean: 30 },
]) {
  for (let i = 0; i < row.n; i++) {
    const x = ((i + 0.2 + rnd() * 0.6) / row.n) * W;
    const h = row.hMin + rnd() * (row.hMax - row.hMin);
    const w = row.w * (0.85 + rnd() * 0.4);
    const rot = row.lean + (rnd() - 0.5) * 14;
    parts.push(feather(x, row.y, h, w, rot, rnd()));
  }
}
// A few loose feathers lifting off above the fringe.
for (let i = 0; i < 8; i++) {
  const x = 60 + rnd() * (W - 120);
  const y = 30 + rnd() * 46;
  parts.push(feather(x, y, 20 + rnd() * 12, 3.4 + rnd() * 1.4, 40 + (rnd() - 0.5) * 90, rnd()));
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><g fill="#000">${parts.join("")}<rect x="0" y="${BASE}" width="${W}" height="${H - BASE}"/></g></svg>\n`;
const out = fileURLToPath(new URL("../public/images/feather-edge.svg", import.meta.url));
writeFileSync(out, svg);
console.log(`feather edge written (${(svg.length / 1024).toFixed(1)} KB)`);
