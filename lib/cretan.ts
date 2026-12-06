/**
 * The classical seven-circuit labyrinth, as struck on the silver coins of
 * Knossos, drawn as its single winding path. Pure geometry, so the door
 * medallion is an inline SVG with no asset to load.
 *
 * Circuits are numbered 1 (outermost) to 7, and the path visits them in the
 * classical order 3, 2, 1, 4, 7, 6, 5, then the centre. Every circuit runs
 * almost all the way round; the path turns back in two zones either side of
 * the entrance, where the U-turns nest inside each other.
 */

/** Lane width; the figure is 2 x OUTER across. */
const W = 1;
const OUTER = 8 * W;
const r = (lane: number) => OUTER - (lane - 0.5) * W;

/** Angle 0 points down (the entrance); angles grow clockwise on screen. */
const pt = (rad: number, a: number): [number, number] => [-rad * Math.sin(a), rad * Math.cos(a)];

const TAU = Math.PI * 2;
/** Where each group of U-turns sits: A on the left of the entrance, B on the right. */
const A1 = 0.16;
const A2 = 0.66;
const B1 = TAU - 0.35;
const B2 = TAU - 0.88;

function arc(lane: number, from: number, to: number, out: [number, number][]) {
  const n = Math.max(8, Math.ceil(Math.abs(to - from) * 24));
  for (let i = 0; i <= n; i++) out.push(pt(r(lane), from + ((to - from) * i) / n));
}

/**
 * A U-turn from radius ra to rb at angle a: a true semicircle whose bulge
 * points along the direction of travel (dir = +1 clockwise, -1 anticlockwise).
 */
function uturn(ra: number, rb: number, a: number, dir: number, out: [number, number][]) {
  const rm = (ra + rb) / 2;
  const hw = Math.abs(ra - rb) / 2;
  const [cx, cy] = pt(rm, a);
  const radial: [number, number] = [-Math.sin(a), Math.cos(a)];
  // Tangent in the direction of travel (d pt / d angle, normalised, times dir).
  const tan: [number, number] = [-Math.cos(a) * dir, -Math.sin(a) * dir];
  const s0 = ra > rb ? 1 : -1;
  for (let i = 0; i <= 24; i++) {
    const s = (Math.PI * i) / 24;
    const k = s0 * Math.cos(s);
    out.push([cx + radial[0] * hw * k + tan[0] * hw * Math.sin(s), cy + radial[1] * hw * k + tan[1] * hw * Math.sin(s)]);
  }
}

/** The path as one polyline, from outside the entrance to the centre. */
export function cretanPath(): [number, number][] {
  const p: [number, number][] = [];
  p.push([0, OUTER + 0.7 * W]);
  arc(3, 0, B1, p); // in, then circuit 3 clockwise
  uturn(r(3), r(2), B1, 1, p);
  arc(2, B1, A1, p);
  uturn(r(2), r(1), A1, -1, p);
  arc(1, A1, B1, p);
  uturn(r(1), r(4), B1, 1, p);
  arc(4, B1, A2, p);
  uturn(r(4), r(7), A2, -1, p);
  arc(7, A2, B2, p);
  uturn(r(7), r(6), B2, 1, p);
  arc(6, B2, A2, p);
  uturn(r(6), r(5), A2, -1, p);
  arc(5, A2, B2, p);
  uturn(r(5), 0.5 * W, B2, 1, p);
  return p;
}

/** SVG path data for the labyrinth, scaled to fit a circle of the given radius. */
export function cretanD(radius: number) {
  const k = radius / (OUTER + 0.7 * W);
  return cretanPath()
    .map(([x, y], i) => `${i ? "L" : "M"}${(x * k).toFixed(2)} ${(y * k).toFixed(2)}`)
    .join("");
}

/** Lane width at a given drawing radius, for the stroke. */
export const cretanLane = (radius: number) => (radius / (OUTER + 0.7 * W)) * W;
