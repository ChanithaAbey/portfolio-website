// Path generators for "the thread": one thin cobalt Greek-key line that changes
// shape per section. All coordinates are SVG user units.

/**
 * Continuous running meander (Greek key). One period is 10 units wide and the
 * motif sits between y=0 and y=8; the line runs along y=8 between motifs.
 */
export function meanderBorder(periods: number, unit = 4, x0 = 0, y0 = 0) {
  const s = (v: number) => +(v * unit).toFixed(2);
  let d = `M${x0} ${y0 + s(8)}`;
  for (let i = 0; i < periods; i++) {
    const x = x0 + s(i * 10);
    d += ` V${y0} H${x + s(8)} V${y0 + s(6)} H${x + s(4)} V${y0 + s(4)} H${x + s(6)} V${y0 + s(2)} H${x + s(2)} V${y0 + s(8)} H${x + s(10)}`;
  }
  return { d, width: s(periods * 10), height: s(8) };
}

/**
 * Labyrinth floor plan: a square unicursal spiral with an entrance gap, the
 * kind drawn on Cretan coins. `rings` concentric walls, spaced by `gap`.
 */
export function labyrinthPlan(rings = 7, gap = 22) {
  const size = rings * 2 * gap;
  const c = size / 2;
  // Walk inward: right, down, left, up, shrinking by `gap` every two turns.
  let x = 0;
  let y = 0;
  let len = size;
  const pts: [number, number][] = [[x, y]];
  const dirs: [number, number][] = [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1],
  ];
  let k = 0;
  let turns = 0;
  while (len > gap / 2 && turns < 200) {
    const [dx, dy] = dirs[k % 4];
    x += dx * len;
    y += dy * len;
    pts.push([x, y]);
    k++;
    turns++;
    if (k % 2 === 1 && k > 1) len -= gap;
    if (k === 1) len -= 0;
  }
  const d = pts.map(([px, py], i) => `${i ? "L" : "M"}${px.toFixed(1)} ${py.toFixed(1)}`).join(" ");
  return { d, size, centre: c };
}

/** Wing outline: leading edge as a curve, trailing edge stepped like the key. */
export function wingOutline() {
  return {
    d: "M8 188 C70 120 160 46 392 14 L370 44 L386 52 L340 72 L356 82 L306 100 L320 112 L266 126 L278 140 L216 150 L226 164 L156 170 L162 184 L8 188 Z M60 160 C130 112 210 70 330 44 M96 168 C170 130 236 100 300 84",
    width: 400,
    height: 200,
  };
}
