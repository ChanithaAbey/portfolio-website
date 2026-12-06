/**
 * An engraved sun: a solid disc ringed by fine circles and 32 rays, straight
 * and flame-like in turn, drawn as line work like the engravings. The disc
 * takes the medallion colour and the line work the engraving ink, so it
 * follows the ground and the theme. Pure geometry, so no asset to load.
 */
const TAU = Math.PI * 2;
const RAYS = 32;

const f = (n: number) => n.toFixed(2);
const at = (r: number, a: number) => `${f(r * Math.sin(a))} ${f(-r * Math.cos(a))}`;

function rays() {
  const straight: string[] = [];
  const flames: string[] = [];
  for (let k = 0; k < RAYS; k++) {
    const a = (k / RAYS) * TAU;
    if (k % 2 === 0) {
      // A long straight ray: a narrow wedge with a hatch line down its middle.
      const tip = k % 4 === 0 ? 98 : 88;
      const w = 0.05;
      straight.push(`M${at(53, a - w)}L${at(tip, a)}L${at(53, a + w)}`, `M${at(56, a)}L${at(tip - 9, a)}`);
    } else {
      // A flame: a line that sways as it leaves the disc.
      let d = "";
      for (let i = 0; i <= 24; i++) {
        const t = i / 24;
        const r = 54 + t * 26;
        const sway = Math.sin(t * Math.PI * 2.5) * 0.045 * (1 - t * 0.4);
        d += `${i ? "L" : "M"}${at(r, a + sway)}`;
      }
      flames.push(d);
    }
  }
  return { straight: straight.join(""), flames: flames.join("") };
}

const { straight, flames } = rays();
const DOTS = Array.from({ length: 72 }, (_, i) => at(49, (i / 72) * TAU).split(" ").map(Number));

export function SunRays({ className = "" }: { className?: string }) {
  return (
    <svg className={`sun ${className}`} viewBox="-100 -100 200 200" aria-hidden="true" focusable="false">
      <g className="sun-lines">
        <path d={straight} />
        <path d={flames} className="sun-flames" />
        <circle r="51.5" />
        {DOTS.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="0.55" className="sun-dot" />
        ))}
      </g>
      <circle r="45.5" className="sun-disc" />
      <circle r="41" className="sun-ring" />
      <circle r="38.5" className="sun-ring" />
    </svg>
  );
}
