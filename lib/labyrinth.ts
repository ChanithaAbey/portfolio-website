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
};

/** Every wall panel: one per cell side that borders an empty cell. */
export function walls(): Wall[] {
  const cells = cellsOf();
  const out: Wall[] = [];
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
      out.push({ x: (cx + dx * 0.5) * CELL, z: (cz + dz * 0.5) * CELL, alongX });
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
  | { kind: "others"; len: number }
  | { kind: "light"; len: number }
  | { kind: "hand"; len: number };

/*
 * One pace for the whole walk. The camera follows the corridors' centre line
 * with every corner rounded into a quarter circle, and scroll pays for the
 * view's movement, not for the beat: a metre walked costs PACE vh, and a
 * radian turned costs as much as TURN_COST metres more. So a corner takes as
 * much scroll as its motion deserves, a project's stretch of corridor costs
 * what its walk costs, and a fast flick moves the view the same amount
 * wherever it lands. The speed is eased only where a straight meets a corner,
 * so the hand-over from walking to turning never jolts.
 */
/** Scroll per metre walked, in vh. */
const PACE = 8;
/** Radius of the camera's path round each corner, in metres. */
const TURN_R = 1.1;
/** What a radian of turning costs, in metres of walking. */
const TURN_COST = 2.5;
/** How unevenly a corner turns: 0 turns at a constant rate; more starts and ends it more gently. */
const TURN_SOFT = 0.3;
/** Share of a straight spent changing speed at each end. */
const BLEND = 0.15;

const TURN_VH = Math.round(PACE * (TURN_R + TURN_COST) * (Math.PI / 2));
const cornerAt = (k: number) => world(CORNERS[k]);
/** The straight after corner k: from the end of its curve to the start of the next one (the last runs as far as the others). */
const runLength = (k: number) => {
  const j = Math.min(k + 1, CORNERS.length - 1) === k ? k - 1 : k;
  const [ax, az] = cornerAt(j);
  const [bx, bz] = cornerAt(j + 1);
  return Math.hypot(bx - ax, bz - az) - 2 * TURN_R;
};

/**
 * The hand-over to Experience, in vh of scroll: the scene stands still in the
 * daylight and fades away, with Experience already in place beneath it (held
 * by its own pin). The motion layer never lets the page rest part-way through
 * it (handover-motion.ts). sections.css matches it in --lab-hand.
 */
export const HAND_VH = 40;

/** The other projects' stage, in vh: they gather over [32, 67.2], hold, and clear over [134.4, 155.2]. */
const OTHERS_VH = 160;
/** Within the others stage: when the grid gathers, and when it clears. */
export const OTHERS_IN = [0.2, 0.42] as const;
export const OTHERS_OUT = [0.84, 0.97] as const;

/**
 * A scroll script: its stages in vh of scroll, where each starts, the total,
 * and where (as fractions of their stage) the other projects gather, roll up
 * (a grid taller than the screen moves up while it holds) and clear.
 */
export type Script = {
  stages: Stage[];
  starts: number[];
  total: number;
  others: { in: readonly [number, number]; roll: readonly [number, number]; out: readonly [number, number] };
};

/** The doors open over most of a screen; the rest follows from PACE. No hand-over stage where hand is 0 (phones). */
function build(othersLen: number, others: Script["others"], hand = HAND_VH): Script {
  const stages: Stage[] = [
    { kind: "doors", len: 75 },
    { kind: "enter", len: 160 },
  ];
  for (let k = 0; k < CORNERS.length; k++)
    stages.push({ kind: "turn", corner: k, len: TURN_VH }, { kind: "hold", corner: k, len: Math.round(PACE * runLength(k)) });
  stages.push({ kind: "others", len: othersLen }, { kind: "light", len: 140 });
  if (hand > 0) stages.push({ kind: "hand", len: hand });
  const starts = stages.reduce<number[]>((a, st, i) => (a.push(i ? a[i - 1] + stages[i - 1].len : 0), a), []);
  return { stages, starts, total: stages.reduce((a, st) => a + st.len, 0), others };
}

/** The script wherever the other projects fit on the screen. Its length is the server's scroll length. */
export const SCRIPT = build(OTHERS_VH, { in: OTHERS_IN, roll: [OTHERS_IN[1], OTHERS_OUT[0] - 0.04], out: OTHERS_OUT });

/** Total scroll through the scene, in vh (the pin is this plus one screen). */
export const SCRIPT_VH = SCRIPT.total;

/**
 * Phones and short screens: no hand-over. The scene ends in the doorway's
 * light and the page scrolls on into Experience (scriptFor, sections.css).
 */
export const PHONE_QUERY = "(max-width: 899px), (max-height: 599px)";

/** How long the other projects stay put once their grid has rolled to its end, in vh of scroll. */
const OTHERS_DWELL = 70;
const scripts = new Map<number, Script>();

/**
 * The script for a grid of other projects that overflows the screen by
 * rollVh (phones). The grid rolls up exactly as far as the page scrolls, as a
 * page would, then holds for OTHERS_DWELL before it clears, so every card
 * reads at a normal pace and the last ones do not leave the moment they
 * arrive. The others stage grows by what that takes; the pin grows with it
 * (--lab-extra, sections.css). Gathering and clearing keep their lengths.
 *
 * This is the phone script, overflowing grid or not: it has no hand-over
 * stage, so the scene ends as the doorway's light fills the screen.
 */
export function scriptFor(rollVh: number): Script {
  const r = Math.ceil(Math.max(0, rollVh));
  const [inA, inB, outA, outB] = [OTHERS_IN[0] * OTHERS_VH, OTHERS_IN[1] * OTHERS_VH, OTHERS_OUT[0] * OTHERS_VH, OTHERS_OUT[1] * OTHERS_VH];
  const len = inB + r + OTHERS_DWELL + (outB - outA) + (OTHERS_VH - outB);
  const key = r === 0 || len <= OTHERS_VH ? 0 : r;
  let s = scripts.get(key);
  if (!s) {
    const f = (v: number) => v / len;
    const leave = inB + r + OTHERS_DWELL;
    s = key
      ? build(len, { in: [f(inA), f(inB)], roll: [f(inB), f(inB + r)], out: [f(leave), f(leave + outB - outA)] }, 0)
      : build(OTHERS_VH, SCRIPT.others, 0);
    scripts.set(key, s);
  }
  return s;
}

/**
 * The script the page is laid out for. LabyrinthStage sets it as it measures
 * the grid; the scene, the hand-over and the music read it.
 */
let live = SCRIPT;
export const liveScript = () => live;
export function setLiveScript(s: Script) {
  live = s;
}

const lenOf = (script: Script, kind: Stage["kind"]) => script.stages.find((s) => s.kind === kind)!.len;

/** Progress (0 to 1) at a fraction of the first stage of a kind (and corner). */
function stageAt(script: Script, kind: Stage["kind"], frac: number, corner?: number) {
  const { stages, starts, total } = script;
  const i = stages.findIndex((s) => s.kind === kind && (corner === undefined || ("corner" in s && s.corner === corner)));
  return (starts[i] + stages[i].len * frac) / total;
}

/**
 * Where the doors have just finished opening: the start of the first corridor.
 * The low horn plays here, once, as you step inside.
 */
export const doorsOpen = (script: Script = SCRIPT) => stageAt(script, "enter", 0);
export const DOORS_OPEN = doorsOpen();

/** Progress at which project k is fully in view. */
export const holdProgress = (k: number, script: Script = SCRIPT) => stageAt(script, "hold", 0.4, k);

/**
 * An opacity too faint to see, given to a panel just before it arrives. The
 * compositor does not draw (or rasterise) a layer at opacity 0, so without it
 * the whole panel is rasterised on the frame it first shows, which stalls the
 * scroll for half a second; at this opacity it is ready in advance.
 */
const WARM = 0.002;
/** Progress at which the other projects are all in view (where a grid rolls, the start of its roll). */
export const othersProgress = (script: Script = SCRIPT) =>
  stageAt(script, "others", script === SCRIPT ? (OTHERS_IN[1] + OTHERS_OUT[0]) / 2 : script.others.roll[0]);

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0 before a, 1 after b, eased in between. */
const ramp = (t: number, a: number, b: number) => ease(clamp((t - a) / (b - a)));

/** Where the turn's easing puts the camera, 0 to 1 through a corner: gentle at both ends. */
const turnCurve = (t: number) => t - (TURN_SOFT * Math.sin(2 * Math.PI * t)) / (2 * Math.PI);

/**
 * Distance covered (0 to D) at time t through a stretch whose speed starts at
 * v0, eases to a cruise over the first share q, and eases to v1 over the last.
 * Speeds are in metres per whole stage.
 */
function travel(t: number, D: number, v0: number, v1: number, q = BLEND) {
  const a = (D - (q * (v0 + v1)) / 2) / (1 - q);
  if (t <= q) return v0 * t + ((a - v0) * t * t) / (2 * q);
  const head = (q * (v0 + a)) / 2;
  if (t <= 1 - q) return head + a * (t - q);
  const u = t - (1 - q);
  return head + a * (1 - 2 * q) + a * u + ((v1 - a) * u * u) / (2 * q);
}

/** How fast the camera moves at either end of a corner, in metres per vh. */
const TURN_EDGE_SPEED = (TURN_R * (Math.PI / 2) * (1 - TURN_SOFT)) / TURN_VH;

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
  /** The hand-over: 0 the scene, 1 the scene faded away to show Experience beneath it. */
  exit: number;
  /** Index of the project currently held, or -1. */
  current: number;
};

/** Everything on screen at scroll progress p (0 to 1). */
export function frameAt(p: number, script: Script = SCRIPT, projects = CORNERS.length): Frame {
  const { stages: STAGES, starts: STARTS, others: O } = script;
  const at = clamp(p) * script.total;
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

  const [ax, az] = cornerAt(0);
  const last = CORNERS.length - 1;
  const [lx, lz] = cornerAt(last);
  // The final corridor: past the last project, the other projects, then the way out.
  const runFrom = lx + FINAL_HEADING[0] * (TURN_R + runLength(last));
  const runMid = EXIT[0] - 17;
  const othersSpeed = runMid - runFrom; // metres per others stage, walked at a steady rate

  switch (st.kind) {
    case "doors":
      f.doors = ease(t);
      f.cam.z = START_Z - 1.2 * t;
      break;
    case "enter": {
      // From rest at the doors, down the first corridor, slowing to the pace of the first corner.
      f.doors = 1;
      if (t > 0.7) f.panels[0] = { o: WARM, x: TURNS[0] * 0.22, s: 1 };
      const from = START_Z - 1.2;
      const to = az - HEADINGS[0][1] * TURN_R;
      f.cam.x = ax;
      f.cam.z = from - travel(t, from - to, 0, TURN_EDGE_SPEED * st.len, 0.3);
      break;
    }
    case "turn": {
      // Round corner k on a quarter circle, the view swinging with the path.
      f.doors = 1;
      const k = st.corner;
      const [cx, cz] = cornerAt(k);
      const hi = HEADINGS[k];
      const ho = HEADINGS[k + 1];
      const g = turnCurve(t);
      const th = (g * Math.PI) / 2;
      // Centre of the curve; it starts TURN_R before the corner and ends TURN_R into the next corridor.
      const ox = cx + (ho[0] - hi[0]) * TURN_R;
      const oz = cz + (ho[1] - hi[1]) * TURN_R;
      f.cam.x = ox + TURN_R * (-Math.cos(th) * ho[0] + Math.sin(th) * hi[0]);
      f.cam.z = oz + TURN_R * (-Math.cos(th) * ho[1] + Math.sin(th) * hi[1]);
      f.cam.yaw = lerp(headingAngle(hi), headingAngle(ho), g);
      // Panel k slides in from the side the camera is turning towards.
      const inn = ramp(t, 0.35, 1);
      f.panels[k] = { o: Math.max(inn, WARM), x: TURNS[k] * 0.22 * (1 - inn), s: 1 };
      break;
    }
    case "hold": {
      // Walk on down the corridor with project k on screen; it is left behind
      // before the next niche, so the statue is seen on the way to the corner.
      f.doors = 1;
      const k = st.corner;
      const [cx, cz] = cornerAt(k);
      const h = HEADINGS[k + 1];
      f.cam.yaw = headingAngle(h);
      const edge = TURN_EDGE_SPEED * st.len;
      const d = TURN_R + travel(t, runLength(k), edge, k === last ? (othersSpeed * st.len) / lenOf(script, "others") : edge);
      f.cam.x = cx + h[0] * d;
      f.cam.z = cz + h[1] * d;
      f.current = k;
      if (k === last) {
        f.panels[k] = { o: 1, x: 0, s: 1 };
        if (t > 0.4) f.others = { in: 0, o: WARM, x: 0.22, s: 1, t: 0 };
      } else {
        const out = ramp(t, 0.6, 0.8);
        f.panels[k] = { o: 1 - out, x: 0, s: 1 + 0.25 * out };
        if (t > 0.7) f.panels[k + 1] = { o: WARM, x: TURNS[k + 1] * 0.22, s: 1 };
      }
      break;
    }
    case "others": {
      // The last panel is left behind and gone before the other projects
      // gather in the middle of the corridor; they hold, then clear the way.
      f.doors = 1;
      f.cam.yaw = headingAngle(FINAL_HEADING);
      f.cam.z = lz;
      f.cam.x = lerp(runFrom, runMid, t);
      const out = ramp(t, 0, O.in[0] - (0.03 * OTHERS_VH) / st.len);
      f.panels[last] = { o: 1 - out, x: 0, s: 1 + 0.25 * out };
      // Like a featured project: they slide in from the side, hold, then grow
      // and fade as the camera walks past them towards the light.
      const inn = ramp(t, O.in[0], O.in[1]);
      const gone = ramp(t, O.out[0], O.out[1]);
      f.others = { in: inn, o: Math.max(inn * (1 - gone), t < O.in[1] ? WARM : 0), x: 0.22 * (1 - inn), s: 1 + 0.25 * gone, t };
      f.light = 0;
      break;
    }
    case "light":
    case "hand": {
      // The light at the end of the corridor: the camera speeds towards it,
      // it grows until it fills the frame, and its colour settles from white
      // into the next section's ground, like eyes adjusting to daylight.
      // Then, standing in it, the scene fades away (the hand-over).
      const hand = st.kind === "hand";
      const lt = hand ? 1 : t; // the light stage's time, held at its end
      f.doors = 1;
      f.cam.yaw = headingAngle(FINAL_HEADING);
      f.cam.z = lz;
      const reach = EXIT[0] - 1.1;
      const u = clamp(lt / 0.86);
      // Leaves at the others' walking speed, then gathers pace towards the light.
      const lead = clamp((othersSpeed / lenOf(script, "others")) * (0.86 * lenOf(script, "light")) / (reach - runMid));
      f.cam.x = lt < 0.86 ? lerp(runMid, reach, lead * u + (1 - lead) * u ** 2.2) : lerp(reach, EXIT[0] - 0.3, ease((lt - 0.86) / 0.14));
      f.light = lt;
      // A little slack at each end, so the page resting a pixel short still shows all or nothing.
      f.exit = hand ? clamp((t - 0.03) / 0.94) : 0;
      break;
    }
  }
  // Outside to inside: the camera crosses the facade line.
  f.inside = ramp(-f.cam.z, -(FACADE_Z + 1), -(FACADE_Z - 3));
  return f;
}
