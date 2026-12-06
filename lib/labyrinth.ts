/**
 * The labyrinth (BRIEF-v2 section 8): its plan, and the scroll script that
 * drives both the 3D camera and the HTML panels from one progress value.
 * Pure data and maths, shared by the server markup (for the scroll length),
 * the stage controller and the three.js scene.
 *
 * The plan is a small hand-authored grid, not a random maze: a corridor from
 * the doorway, five right-angle turns (right, left, right, left, right), and a
 * long final corridor that ends at the Minotaur. Short dead ends branch off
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

/** Torches: on the back wall of each corner's niche, so the glow sits right behind the project. */
export const TORCHES: V2[] = CORNERS.map((c, k) => {
  const [x, z] = world(c);
  const h = HEADINGS[k];
  return [x + h[0] * CELL * 1.36, z + h[1] * CELL * 1.36];
});

/* ------------------------------------------------------------------ */
/* The scroll script                                                   */
/* ------------------------------------------------------------------ */

type Stage =
  | { kind: "doors"; len: number }
  | { kind: "enter"; len: number }
  | { kind: "turn"; corner: number; len: number }
  | { kind: "hold"; corner: number; len: number }
  | { kind: "walk"; corner: number; len: number }
  | { kind: "inscriptions"; len: number }
  | { kind: "minotaur"; len: number }
  | { kind: "flash"; len: number };

/** Stage lengths in vh of scroll. Each project holds for 60vh (the brief asks for 60 to 80). */
const STAGES: Stage[] = (() => {
  const s: Stage[] = [
    { kind: "doors", len: 30 },
    { kind: "enter", len: 50 },
  ];
  for (let k = 0; k < CORNERS.length; k++) {
    s.push({ kind: "turn", corner: k, len: 25 }, { kind: "hold", corner: k, len: 60 });
    if (k < CORNERS.length - 1) s.push({ kind: "walk", corner: k, len: 30 });
  }
  s.push({ kind: "inscriptions", len: 80 }, { kind: "minotaur", len: 90 }, { kind: "flash", len: 25 });
  return s;
})();

/** Total scroll through the scene, in vh (the pin is this plus one screen). */
export const SCRIPT_VH = STAGES.reduce((a, s) => a + s.len, 0);

const STARTS = STAGES.reduce<number[]>((a, s, i) => (a.push(i ? a[i - 1] + STAGES[i - 1].len : 0), a), []);

/** Progress (0 to 1) at which project k is fully in view: the middle of its hold. */
export function holdProgress(k: number) {
  const i = STAGES.findIndex((s) => s.kind === "hold" && s.corner === k);
  return (STARTS[i] + STAGES[i].len * 0.4) / SCRIPT_VH;
}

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
  title: number;
  /** Per project: opacity, sideways offset (fraction of the viewport, signed) and scale. */
  panels: { o: number; x: number; s: number }[];
  /** Per inscription: opacity, drift (0 to 1 as it passes) and side. */
  inscriptions: { o: number; t: number }[];
  minotaur: { o: number; scale: number; turn: number };
  flash: number;
  exit: number;
  /** Index of the project currently held, or -1. */
  current: number;
};

export const INSCRIPTION_COUNT = 4;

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
    title: 0,
    panels: Array.from({ length: projects }, () => ({ o: 0, x: 0, s: 1 })),
    inscriptions: Array.from({ length: INSCRIPTION_COUNT }, () => ({ o: 0, t: 0 })),
    minotaur: { o: 0, scale: 0.75, turn: 0 },
    flash: 0,
    exit: 0,
    current: -1,
  };

  const cornerW = (k: number) => world(CORNERS[k]);
  const [ax, az] = cornerW(0);
  const [ex, ez] = world(END);

  switch (st.kind) {
    case "doors":
      f.doors = ease(t);
      f.title = 1;
      f.cam.z = START_Z - 1.2 * t;
      break;
    case "enter": {
      f.doors = 1;
      f.title = 1 - ramp(t, 0.1, 0.45);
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
        f.panels[k] = { o: inn, x: TURNS[k] * 0.22 * (1 - inn), s: 1 };
      } else if (st.kind === "hold") {
        f.cam.yaw = to;
        // A slow step forward keeps the view alive while the panel is read.
        f.cam.x += h[0] * (STEP_IN + 0.5 * t);
        f.cam.z += h[1] * (STEP_IN + 0.5 * t);
        f.panels[k] = { o: 1, x: 0, s: 1 };
        f.current = k;
      } else {
        f.cam.yaw = to;
        const [nx, nz] = cornerW(k + 1);
        const e = ease(t);
        f.cam.x = lerp(cx + h[0] * (STEP_IN + 0.5), nx, e);
        f.cam.z = lerp(cz + h[1] * (STEP_IN + 0.5), nz, e);
        // Walk past the panel: it grows and fades as if left behind.
        const out = ramp(t, 0, 0.45);
        f.panels[k] = { o: 1 - out, x: 0, s: 1 + 0.25 * out };
      }
      break;
    }
    case "inscriptions": {
      f.doors = 1;
      const last = CORNERS.length - 1;
      const [cx, cz] = cornerW(last);
      f.cam.yaw = headingAngle(FINAL_HEADING);
      const startX = cx + STEP_IN + 0.5;
      const endX = ex - 12;
      f.cam.x = lerp(startX, endX, t);
      f.cam.z = cz;
      const out = ramp(t, 0, 0.22);
      f.panels[last] = { o: 1 - out, x: 0, s: 1 + 0.25 * out };
      // Inscriptions pass one after another, alternating walls.
      f.inscriptions = f.inscriptions.map((_, j) => {
        const c = 0.18 + (j / (INSCRIPTION_COUNT - 1)) * 0.68;
        const local = (t - (c - 0.2)) / 0.4; // 0 to 1 across its window
        const o = ramp(local, 0, 0.25) * (1 - ramp(local, 0.75, 1));
        return { o, t: clamp(local) };
      });
      f.minotaur = { o: ramp(t, 0.7, 1) * 0.35, scale: 0.75, turn: 0 };
      break;
    }
    case "minotaur": {
      f.doors = 1;
      f.cam.yaw = headingAngle(FINAL_HEADING);
      f.cam.z = ez;
      f.cam.x = lerp(ex - 12, ex - 4.6, ease(t));
      f.cam.pitch = 0.1 * ease(t);
      f.minotaur = { o: lerp(0.35, 1, ramp(t, 0, 0.35)), scale: lerp(0.75, 1.15, ease(t)), turn: ramp(t, 0.15, 0.85) };
      f.flash = ramp(t, 0.8, 1) * 0.6;
      break;
    }
    case "flash": {
      f.doors = 1;
      f.cam.yaw = headingAngle(FINAL_HEADING);
      f.cam.z = ez;
      f.cam.x = lerp(ex - 4.6, ex - 4.0, t);
      f.cam.pitch = 0.1;
      f.minotaur = { o: 1, scale: 1.15 + 0.08 * t, turn: 1 };
      f.flash = lerp(0.6, 1, ramp(t, 0, 0.35));
      f.exit = ramp(t, 0.4, 1);
      break;
    }
  }
  // Outside to inside: the camera crosses the facade line.
  f.inside = ramp(-f.cam.z, -(FACADE_Z + 1), -(FACADE_Z - 3));
  return f;
}

/** The Minotaur's place: the end of the final corridor. */
export const MINOTAUR_AT: V2 = [world(END)[0] - 0.6, world(END)[1]];
