/**
 * The labyrinth (BRIEF-v2 section 8): its plan, and the scroll script that
 * drives both the 3D camera and the HTML panels from one progress value.
 * Pure data and maths, shared by the server markup (for the scroll length),
 * the stage controller and the three.js scene.
 *
 * The plan is a small hand-authored grid, not a random maze: a corridor from
 * the doorway, five right-angle turns (right, left, right, left, right), and a
 * long final corridor that opens into daylight. Short dead ends branch off
 * along the way, and straight ahead of every corner a niche holds an artefact.
 */

/** Grid cell size and wall height, in metres. */
export const CELL = 3;
export const WALL_H = 4.5;
export const EYE = 1.62;

type V2 = [number, number];

/** Corridor centre line in cells (x, z). The camera enters along -z. */
const ROUTE: V2[] = [
  [0, 1],
  [0, -4],
  [4, -4],
  [4, -8],
  [8, -8],
  [8, -12],
  [20, -12],
];
/** One-cell dead ends that make it read as a maze. */
const BRANCHES: V2[] = [
  [-1, -1],
  [1, -2],
  [2, -3],
  [3, -6],
  [6, -7],
  [9, -10],
  [12, -11],
  [15, -13],
  [18, -11],
];
/** The doorway cell: its outer (+z) side is the entrance in the facade. */
export const DOOR: V2 = [0, 1];
/** Where the facade stands (world z), and where the camera starts. */
export const FACADE_Z = (DOOR[1] + 0.5) * CELL;
const START_Z = FACADE_Z + 8;

const key = (c: V2) => `${c[0]},${c[1]}`;
const sub = (a: V2, b: V2): V2 => [Math.sign(a[0] - b[0]), Math.sign(a[1] - b[1])];

/** Unit headings of the six runs, in cells. */
const HEADINGS: V2[] = ROUTE.slice(1).map((c, i) => sub(c, ROUTE[i]));
/** Corner k is where run k turns into run k + 1. */
export const CORNERS: V2[] = ROUTE.slice(1, 6);
/** +1 for a right turn, -1 for a left one (seen walking in). */
export const TURNS: number[] = CORNERS.map((_, k) => {
  const [ax, az] = HEADINGS[k];
  const [bx, bz] = HEADINGS[k + 1];
  // Cross product (y component) of heading a to heading b; with -z forward, negative is a right turn.
  return az * bx - ax * bz < 0 ? 1 : -1;
});
/** Niches straight ahead of each corner. */
export const NICHES: { cell: V2; facing: V2 }[] = CORNERS.map((c, k) => {
  const h = HEADINGS[k];
  return { cell: [c[0] + h[0], c[1] + h[1]], facing: [-h[0], -h[1]] };
});
export const END: V2 = ROUTE[ROUTE.length - 1];
export const FINAL_HEADING: V2 = HEADINGS[HEADINGS.length - 1];

function cellsOf(): Set<string> {
  const s = new Set<string>();
  for (let i = 0; i < ROUTE.length - 1; i++) {
    const [a, b] = [ROUTE[i], ROUTE[i + 1]];
    const d = sub(b, a);
    for (let c: V2 = [...a] as V2; ; c = [c[0] + d[0], c[1] + d[1]]) {
      s.add(key(c));
      if (c[0] === b[0] && c[1] === b[1]) break;
    }
  }
  for (const b of BRANCHES) s.add(key(b));
  for (const n of NICHES) s.add(key(n.cell));
  return s;
}

export type Wall = {
  /** Centre of the wall's face line, world metres (y is ignored). */
  x: number;
  z: number;
  /** True if the wall runs along x (it faces +z or -z). */
  alongX: boolean;
  /** One wall in a few carries the carved inscription. */
  inscribed: boolean;
};

/** Every wall panel: one per cell side that borders an empty cell. */
export function walls(): Wall[] {
  const cells = cellsOf();
  const out: Wall[] = [];
  let n = 0;
  for (const k of cells) {
    const [cx, cz] = k.split(",").map(Number) as V2;
    const sides: [V2, boolean][] = [
      [[0, 1], true],
      [[0, -1], true],
      [[1, 0], false],
      [[-1, 0], false],
    ];
    for (const [[dx, dz], alongX] of sides) {
      if (cells.has(key([cx + dx, cz + dz]))) continue;
      if (cx === DOOR[0] && cz === DOOR[1] && dz === 1) continue; // the doorway
      if (cx === END[0] && cz === END[1] && dx === FINAL_HEADING[0] && dz === FINAL_HEADING[1]) continue; // the way out
      n++;
      out.push({ x: (cx + dx * 0.5) * CELL, z: (cz + dz * 0.5) * CELL, alongX, inscribed: n % 7 === 3 });
    }
  }
  return out;
}

/** World bounds of the plan, for the floor. */
export function bounds() {
  const cells = [...cellsOf()].map((k) => k.split(",").map(Number) as V2);
  const xs = cells.map((c) => c[0]);
  const zs = cells.map((c) => c[1]);
  return {
    minX: (Math.min(...xs) - 0.5) * CELL,
    maxX: (Math.max(...xs) + 0.5) * CELL,
    minZ: (Math.min(...zs) - 0.5) * CELL,
    maxZ: (Math.max(...zs) + 0.5) * CELL,
  };
}

export const world = (c: V2): V2 => [c[0] * CELL, c[1] * CELL];

/** The way out: the open end of the final corridor, in world metres. */
export const EXIT: V2 = [(END[0] + FINAL_HEADING[0] * 0.5) * CELL, (END[1] + FINAL_HEADING[1] * 0.5) * CELL];

/** Torches: on the back wall of each corner's niche, so the glow sits right behind the project. */
export const TORCHES: V2[] = CORNERS.map((c, k) => {
  const [x, z] = world(c);
  const h = HEADINGS[k];
  return [x + h[0] * CELL * 1.36, z + h[1] * CELL * 1.36];
});

/**
 * Wall torches along the corridors, in iron brackets: one halfway down each
 * run and two in the long final corridor, on alternate sides, always on a
 * solid wall (never across the mouth of a dead end). x and z are the flame's
 * position; nx and nz point from the wall into the corridor.
 */
export const WALL_TORCHES: { x: number; z: number; nx: number; nz: number }[] = (() => {
  const cells = cellsOf();
  const out: { x: number; z: number; nx: number; nz: number }[] = [];
  let side = 1;
  for (let i = 0; i < ROUTE.length - 1; i++) {
    const [a, b] = [ROUTE[i], ROUTE[i + 1]];
    const h = HEADINGS[i];
    const len = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]);
    const spots = len > 8 ? [0.3, 0.62] : [0.5];
    for (const f of spots) {
      const n = Math.round(len * f);
      const c: V2 = [a[0] + h[0] * n, a[1] + h[1] * n];
      // Try one side, then the other: the torch needs a wall behind it.
      for (const sgn of [side, -side]) {
        const perp: V2 = [-h[1] * sgn, h[0] * sgn];
        if (cells.has(key([c[0] + perp[0], c[1] + perp[1]]))) continue;
        const [x, z] = world(c);
        const off = CELL / 2 - 0.42;
        out.push({ x: x + perp[0] * off, z: z + perp[1] * off, nx: -perp[0], nz: -perp[1] });
        break;
      }
      side = -side;
    }
  }
  return out;
})();

/* ------------------------------------------------------------------ */
/* The scroll script                                                   */
/* ------------------------------------------------------------------ */

type Stage =
  | { kind: "doors"; len: number }
  | { kind: "enter"; len: number }
  | { kind: "turn"; corner: number; len: number }
  | { kind: "hold"; corner: number; len: number }
  | { kind: "walk"; corner: number; len: number }
  | { kind: "others"; len: number }
  | { kind: "light"; len: number };

/**
 * Stage lengths in vh of scroll. One wheel step (about 100 px) moves the
 * scene a little, not a whole beat: the doors take most of a screen to open
 * and each project holds for 80vh (the brief asks for 60 to 80).
 */
const STAGES: Stage[] = (() => {
  const s: Stage[] = [
    { kind: "doors", len: 75 },
    { kind: "enter", len: 70 },
  ];
  for (let k = 0; k < CORNERS.length; k++) {
    s.push({ kind: "turn", corner: k, len: 35 }, { kind: "hold", corner: k, len: 80 });
    if (k < CORNERS.length - 1) s.push({ kind: "walk", corner: k, len: 40 });
  }
  s.push({ kind: "others", len: 160 }, { kind: "light", len: 140 });
  return s;
})();

/** Total scroll through the scene, in vh (the pin is this plus one screen). */
export const SCRIPT_VH = STAGES.reduce((a, s) => a + s.len, 0);

const STARTS = STAGES.reduce<number[]>((a, s, i) => (a.push(i ? a[i - 1] + STAGES[i - 1].len : 0), a), []);

/** Progress (0 to 1) at a fraction of the first stage of a kind (and corner). */
function stageAt(kind: Stage["kind"], frac: number, corner?: number) {
  const i = STAGES.findIndex((s) => s.kind === kind && (corner === undefined || ("corner" in s && s.corner === corner)));
  return (STARTS[i] + STAGES[i].len * frac) / SCRIPT_VH;
}

/** Progress at which project k is fully in view. */
export const holdProgress = (k: number) => stageAt("hold", 0.4, k);
/** Within the others stage: when the grid gathers, and when it clears. */
export const OTHERS_IN = [0.2, 0.42] as const;

/**
 * An opacity too faint to see, given to a panel just before it arrives. The
 * compositor does not draw (or rasterise) a layer at opacity 0, so without it
 * the whole panel is rasterised on the frame it first shows, which stalls the
 * scroll for half a second; at this opacity it is ready in advance.
 */
const WARM = 0.002;
export const OTHERS_OUT = [0.84, 0.97] as const;
/** Progress at which the other projects are all in view. */
export const othersProgress = () => stageAt("others", (OTHERS_IN[1] + OTHERS_OUT[0]) / 2);

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0 before a, 1 after b, eased in between. */
const ramp = (t: number, a: number, b: number) => ease(clamp((t - a) / (b - a)));

/** How far into the new corridor the camera steps while it turns a corner, in metres. */
const STEP_IN = 1.3;

const headingAngle = (h: V2) => Math.atan2(-h[0], -h[1]); // yaw: 0 looks down -z, -PI/2 looks down +x

export type Frame = {
  /** Camera position and yaw (radians; 0 looks down -z). */
  cam: { x: number; z: number; yaw: number; pitch: number };
  /** 0 outside the facade, 1 inside the labyrinth. */
  inside: number;
  doors: number;
  /** Per project: opacity, sideways offset (fraction of the viewport, signed) and scale. */
  panels: { o: number; x: number; s: number }[];
  /**
   * The other projects, moving as one panel like a featured project: how far
   * they have arrived (0 to 1), opacity, sideways offset (fraction of the
   * viewport), scale, and the time through their stage.
   */
  others: { in: number; o: number; x: number; s: number; t: number };
  /** The light at the end: 0 a distant glow, 1 daylight filling the frame. */
  light: number;
  /** The next section's ground over everything, for the hand-over. */
  exit: number;
  /** Index of the project currently held, or -1. */
  current: number;
};

/** Everything on screen at scroll progress p (0 to 1). */
export function frameAt(p: number, projects = CORNERS.length): Frame {
  const at = clamp(p) * SCRIPT_VH;
  let i = STAGES.length - 1;
  for (let j = 0; j < STAGES.length; j++) {
    if (at < STARTS[j] + STAGES[j].len) {
      i = j;
      break;
    }
  }
  const st = STAGES[i];
  const t = clamp((at - STARTS[i]) / st.len);

  const f: Frame = {
    cam: { x: 0, z: START_Z, yaw: 0, pitch: 0 },
    inside: 0,
    doors: 0,
    panels: Array.from({ length: projects }, () => ({ o: 0, x: 0, s: 1 })),
    others: { in: 0, o: 0, x: 0, s: 1, t: 0 },
    light: 0,
    exit: 0,
    current: -1,
  };

  const cornerW = (k: number) => world(CORNERS[k]);
  const [ax, az] = cornerW(0);
  const last = CORNERS.length - 1;
  const [lx, lz] = cornerW(last);
  // The final corridor: from the last corner to the way out.
  const runFrom = lx + FINAL_HEADING[0] * (STEP_IN + 0.5);
  const runMid = EXIT[0] - 17;

  switch (st.kind) {
    case "doors":
      f.doors = ease(t);
      f.cam.z = START_Z - 1.2 * t;
      break;
    case "enter": {
      f.doors = 1;
      if (t > 0.4) f.panels[0] = { o: WARM, x: TURNS[0] * 0.22, s: 1 };
      const e = ease(t);
      f.cam.x = ax;
      f.cam.z = lerp(START_Z - 1.2, az, e);
      break;
    }
    case "turn":
    case "hold":
    case "walk": {
      f.doors = 1;
      const k = st.corner;
      const [cx, cz] = cornerW(k);
      const from = headingAngle(HEADINGS[k]);
      const to = headingAngle(HEADINGS[k + 1]);
      f.cam.x = cx;
      f.cam.z = cz;
      const h = HEADINGS[k + 1];
      if (st.kind === "turn") {
        // Round the corner: turn while stepping into the new corridor, so the
        // inner corner never fills half the view.
        f.cam.yaw = lerp(from, to, ease(t));
        f.cam.x += h[0] * STEP_IN * ease(t);
        f.cam.z += h[1] * STEP_IN * ease(t);
        // Panel k slides in from the side the camera is turning towards.
        const inn = ramp(t, 0.35, 1);
        f.panels[k] = { o: Math.max(inn, WARM), x: TURNS[k] * 0.22 * (1 - inn), s: 1 };
      } else if (st.kind === "hold") {
        f.cam.yaw = to;
        // A slow step forward keeps the view alive while the panel is read.
        f.cam.x += h[0] * (STEP_IN + 0.5 * t);
        f.cam.z += h[1] * (STEP_IN + 0.5 * t);
        f.panels[k] = { o: 1, x: 0, s: 1 };
        f.current = k;
        if (k === last && t > 0.4) f.others = { in: 0, o: WARM, x: 0.22, s: 1, t: 0 };
      } else {
        f.cam.yaw = to;
        const [nx, nz] = cornerW(k + 1);
        const e = ease(t);
        f.cam.x = lerp(cx + h[0] * (STEP_IN + 0.5), nx, e);
        f.cam.z = lerp(cz + h[1] * (STEP_IN + 0.5), nz, e);
        // Walk past the panel: it grows and fades as if left behind.
        const out = ramp(t, 0, 0.45);
        f.panels[k] = { o: 1 - out, x: 0, s: 1 + 0.25 * out };
        if (t > 0.4) f.panels[k + 1] = { o: WARM, x: TURNS[k + 1] * 0.22, s: 1 };
      }
      break;
    }
    case "others": {
      // The last panel is left behind and gone before the other projects
      // gather in the middle of the corridor; they hold, then clear the way.
      f.doors = 1;
      f.cam.yaw = headingAngle(FINAL_HEADING);
      f.cam.z = lz;
      f.cam.x = lerp(runFrom, runMid, ease(t));
      const out = ramp(t, 0, OTHERS_IN[0] - 0.03);
      f.panels[last] = { o: 1 - out, x: 0, s: 1 + 0.25 * out };
      // Like a featured project: they slide in from the side, hold, then grow
      // and fade as the camera walks past them towards the light.
      const inn = ramp(t, OTHERS_IN[0], OTHERS_IN[1]);
      const gone = ramp(t, OTHERS_OUT[0], OTHERS_OUT[1]);
      f.others = { in: inn, o: Math.max(inn * (1 - gone), t < OTHERS_IN[1] ? WARM : 0), x: 0.22 * (1 - inn), s: 1 + 0.25 * gone, t };
      f.light = 0;
      break;
    }
    case "light": {
      // The light at the end of the corridor: the camera speeds towards it,
      // it grows until it fills the frame, and its colour settles from white
      // into the next section's ground, like eyes adjusting to daylight.
      f.doors = 1;
      f.cam.yaw = headingAngle(FINAL_HEADING);
      f.cam.z = lz;
      const reach = EXIT[0] - 1.1;
      const u = clamp(t / 0.86);
      f.cam.x = t < 0.86 ? lerp(runMid, reach, u ** 2.2) : lerp(reach, EXIT[0] - 0.3, ease((t - 0.86) / 0.14));
      f.light = t;
      f.exit = ramp(t, 0.86, 0.99);
      break;
    }
  }
  // Outside to inside: the camera crosses the facade line.
  f.inside = ramp(-f.cam.z, -(FACADE_Z + 1), -(FACADE_Z - 3));
  return f;
}
