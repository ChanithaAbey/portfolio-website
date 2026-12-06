/**
 * A laurel wreath in outline: two branches of pointed leaves on a circle,
 * open at the top. Decorative, drawn in currentColor.
 */
export function Laurel({ size = 600, className = "" }: { size?: number; className?: string }) {
  const R = 100;
  const leaves: string[] = [];
  const stems: string[] = [];
  for (const side of [-1, 1]) {
    // From the bottom (90 degrees) round to near the top on each side.
    const a0 = 96;
    const a1 = 250;
    const pts: string[] = [];
    for (let a = a0; a <= a1; a += 4) {
      const t = ((side < 0 ? 180 - a : a) * Math.PI) / 180;
      pts.push(`${(120 + R * Math.cos(t)).toFixed(1)},${(120 + R * Math.sin(t)).toFixed(1)}`);
    }
    stems.push(`M${pts.join(" L")}`);
    let k = 0;
    for (let a = a0 + 6; a <= a1 - 4; a += 11, k++) {
      const deg = side < 0 ? 180 - a : a;
      const t = (deg * Math.PI) / 180;
      const bx = 120 + R * Math.cos(t);
      const by = 120 + R * Math.sin(t);
      // Leaves alternate outside and inside the stem, leaning along it towards the top.
      const out = k % 2 === 0 ? 1 : -1;
      const len = 22 - ((a - a0) / (a1 - a0)) * 8;
      const lean = -side * 0.9;
      const nx = Math.cos(t) * out;
      const ny = Math.sin(t) * out;
      const tx = -Math.sin(t) * lean;
      const ty = Math.cos(t) * lean;
      const dx = nx * 0.55 + tx;
      const dy = ny * 0.55 + ty;
      const m = Math.hypot(dx, dy);
      const ux = dx / m;
      const uy = dy / m;
      const ex = bx + ux * len;
      const ey = by + uy * len;
      const w = len * 0.32;
      const c1x = bx + ux * len * 0.5 - uy * w;
      const c1y = by + uy * len * 0.5 + ux * w;
      const c2x = bx + ux * len * 0.5 + uy * w;
      const c2y = by + uy * len * 0.5 - ux * w;
      leaves.push(`M${bx.toFixed(1)},${by.toFixed(1)} Q${c1x.toFixed(1)},${c1y.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)} Q${c2x.toFixed(1)},${c2y.toFixed(1)} ${bx.toFixed(1)},${by.toFixed(1)}Z`);
    }
  }
  return (
    <svg className={`laurel ${className}`} viewBox="0 0 240 240" width={size} height={size} aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="0.7" strokeLinejoin="round">
        {stems.map((d) => (
          <path key={d} d={d} />
        ))}
        {leaves.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
    </svg>
  );
}
