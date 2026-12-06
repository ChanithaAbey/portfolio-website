/**
 * The running meander (Greek key) as an SVG path, for build scripts. The same
 * shape as meanderBorder() in lib/meander.ts: one period is 10 units wide, the
 * motif sits between y = 0 and y = 8 units, and the line runs along y = 8.
 */
export function meanderPath(periods, unit = 4, x0 = 0, y0 = 0) {
  const s = (v) => +(v * unit).toFixed(2);
  let d = `M${x0} ${y0 + s(8)}`;
  for (let i = 0; i < periods; i++) {
    const x = x0 + s(i * 10);
    d += ` V${y0} H${x + s(8)} V${y0 + s(6)} H${x + s(4)} V${y0 + s(4)} H${x + s(6)} V${y0 + s(2)} H${x + s(2)} V${y0 + s(8)} H${x + s(10)}`;
  }
  return d;
}
