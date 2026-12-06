/**
 * Writes public/images/wing-edge.svg: the feathered edge of Nike's wing that
 * tops the blue Achievements ground (BRIEF-v2 4.1). Used as a CSS mask, so the
 * page carries no path data. Long primaries fan out on the left; shorter,
 * rounder coverts overlap along the rest. Deterministic: same file every run.
 *
 *   node scripts/make-wing-edge.mjs
 */
import { writeFileSync } from "node:fs";

const W = 2400;
const H = 260;
const r = (n) => Math.round(n);
/** A stable pseudo-random value in 0..1 for feather i. */
const rnd = (i) => Math.sin(i * 12.9898) * 0.5 + 0.5;

/** One feather: a vane with a rounded tip, the trailing side wider than the leading one. */
function feather(bx, by, len, w, angle, curve) {
  const N = 26;
  const hw = (u) => w * Math.pow(Math.max(0, 1 - Math.pow(u, 5)), 0.55) * (0.8 + 0.2 * (1 - u));
  const lead = [];
  const trail = [];
  for (let k = 0; k <= N; k++) {
    const u = Math.sin(((k / N) * Math.PI) / 2); // denser towards the tip
    const v = curve * u * u * len;
    lead.push([u * len, v - hw(u) * 0.38]);
    trail.push([u * len, v + hw(u) * 0.62]);
  }
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const pts = [...lead, ...trail.reverse()].map(([x, y]) => `${r(bx + x * c - y * s)} ${r(by - (x * s + y * c))}`);
  return `M${pts.join("L")}Z`;
}

const paths = [];
// Back row: flight feathers, primaries (long, narrow, fanned) on the left.
for (let i = 0, n = 34; i < n; i++) {
  const p = i / (n - 1);
  const len = 190 + 160 * Math.pow(1 - p, 1.5) + (20 + 30 * (1 - p)) * (rnd(i) - 0.5);
  const w = 58 + 64 * Math.pow(p, 0.7);
  const ang = ((126 - 34 * p + 4 * (rnd(i + 3) - 0.5)) * Math.PI) / 180;
  paths.push(feather(-40 + p * (W + 120), H + 40, len, w, ang, 0.07));
}
// Front row: coverts, shorter and rounder, over the bases.
for (let i = 0, m = 40; i < m; i++) {
  const p = i / (m - 1);
  const len = 126 + 50 * (1 - p) + 12 * (rnd(i + 7) - 0.5);
  const ang = ((112 - 20 * p) * Math.PI) / 180;
  paths.push(feather(-20 + p * (W + 60), H + 30, len, 100, ang, 0.06));
}
paths.push(`M0 ${H - 24}H${W}V${H}H0Z`);

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><path d="${paths.join("")}"/></svg>\n`;
writeFileSync(new URL("../public/images/wing-edge.svg", import.meta.url), svg);
console.log(`wing-edge.svg: ${(svg.length / 1024).toFixed(1)} KB`);
