/**
 * Writes the footer's sea (BRIEF-v2 section 10.5), as masks the CSS fills
 * with the ground's colours, so the page carries no path data:
 *   public/images/wave-edge.svg  a row of curling wave crests over a solid
 *                                base: the top of the footer (the sea rising
 *                                over Contact) and the waterline.
 *   public/images/sea-lines.svg  the engraved sea: rows of fine wavy lines,
 *                                close at the horizon and wider apart nearer,
 *                                broken here and there like a burin's cut.
 *
 *   node scripts/make-sea.mjs
 */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const f = (n) => n.toFixed(1);
let seed = 41;
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const write = (name, svg) => {
  writeFileSync(fileURLToPath(new URL(`../public/images/${name}`, import.meta.url)), svg);
  console.log(`${name} written (${(svg.length / 1024).toFixed(1)} KB)`);
};

// Wave crests: each one rises, curls over at its lip and falls back.
{
  const W = 1600;
  const H = 120;
  const B = 74; // the trough line
  let d = `M0 ${H}L0 ${B}`;
  let x = 0;
  while (x < W) {
    const w = 150 + rnd() * 60;
    const h = 40 + rnd() * 22; // crest height above the trough
    const top = B - h;
    d +=
      `C${f(x + w * 0.25)} ${B} ${f(x + w * 0.42)} ${f(B - h * 0.55)} ${f(x + w * 0.6)} ${f(top + 4)}` +
      `C${f(x + w * 0.68)} ${f(top - 3)} ${f(x + w * 0.84)} ${f(top - 2)} ${f(x + w * 0.86)} ${f(top + 9)}` +
      // the curl: the lip turns back under itself
      `C${f(x + w * 0.79)} ${f(top + 4)} ${f(x + w * 0.73)} ${f(top + 12)} ${f(x + w * 0.79)} ${f(top + 20)}` +
      `C${f(x + w * 0.86)} ${f(top + 30)} ${f(x + w * 0.93)} ${B} ${f(x + w)} ${B}`;
    x += w;
  }
  d += `L${f(x)} ${H}Z`;
  // A little spray off a few crests.
  let spray = "";
  for (let i = 0; i < 26; i++) {
    const cx = rnd() * W;
    const cy = 8 + rnd() * 26;
    spray += `M${f(cx)} ${f(cy)}m-1.6 0a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0`;
  }
  write("wave-edge.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><path d="${d}${spray}"/></svg>\n`);
}

// The engraved sea.
{
  const W = 1600;
  const H = 260;
  let paths = "";
  let y = 6;
  let gap = 4.5;
  while (y < H - 2) {
    const amp = 0.8 + (y / H) * 2.6;
    const len = 26 + (y / H) * 52;
    const phase = rnd() * len;
    let x = -phase;
    let d = "";
    // Long cuts with short breaks, as an engraver's line runs.
    let left = 200 + rnd() * 700;
    while (x < W) {
      const seg = len * (0.85 + rnd() * 0.3);
      d += `${d ? "" : `M${f(x)} ${f(y)}`}Q${f(x + seg / 4)} ${f(y - amp)} ${f(x + seg / 2)} ${f(y)}T${f(x + seg)} ${f(y)}`;
      x += seg;
      left -= seg;
      if (left <= 0) {
        paths += `<path d="${d}"/>`;
        d = "";
        x += 10 + rnd() * 50;
        left = 200 + rnd() * 700;
      }
    }
    if (d) paths += `<path d="${d}"/>`;
    y += gap;
    gap *= 1.075;
  }
  write("sea-lines.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><g fill="none" stroke="#000" stroke-width="1.3" stroke-linecap="round">${paths}</g></svg>\n`);
}
