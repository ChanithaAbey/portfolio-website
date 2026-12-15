"use client";

import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import {
  AdditiveBlending,
  BoxGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DoubleSide,
  Fog,
  HemisphereLight,
  InstancedMesh,
  MathUtils,
  MeshBasicMaterial,
  MeshLambertMaterial,
  MeshStandardMaterial,
  Object3D,
  RepeatWrapping,
  SRGBColorSpace,
  type Mesh,
  type PointLight,
  type Sprite,
  type Texture,
  type Camera,
  type Group,
  type Scene,
  type WebGLRenderer,
} from "three";
import { CELL, CORNERS, EXIT, EYE, FACADE_Z, NICHES, TORCHES, WALL_H, WALL_TORCHES, bounds, frameAt, liveScript, walls, world, type Wall } from "@/lib/labyrinth";

export type LabLook = "day" | "night";

/** What the page feeds the scene each frame, without re-rendering React. */
export type LabDrive = { p: number };

/**
 * Night: cobalt-tinted walls and pale blue torches (BRIEF-v2 section 8). The
 * inside always uses it, in both themes. Day is only the outside: the facade
 * and forecourt in cool white marble under the page's own light. Inside is always dark; outside the facade is
 * the page's neutral ground, read from the CSS tokens.
 */
const LOOK: Record<LabLook, { wall: string; floor: string; inside: string; torch: string; flame: [string, string, string]; iron: string; marble: string; hemi: [string, string, number] }> = {
  day: { wall: "#eef1f8", floor: "#d9dde6", inside: "#0a0c14", torch: "#d4e0ff", flame: ["#ffffff", "#a8bcff", "#3752be"], iron: "#232a3c", marble: "#e2e6f0", hemi: ["#ffffff", "#e8ebf2", 0.8] },
  night: { wall: "#a9b8ee", floor: "#74809f", inside: "#060a18", torch: "#a8c2ff", flame: ["#f4f7ff", "#9db6ff", "#3f5cf0"], iron: "#1a2040", marble: "#c9d6ff", hemi: ["#c6d4ff", "#0c1230", 0.45] },
};

/** Where the flames of the wall torches burn, above the floor (m). */
const FLAME_Y = 2.72;
const FLAME_W = 0.3;
const FLAME_H = 0.56;
/** Every torch, for choosing the two that carry real light: the niches' and the wall torches. */
const ALL_TORCHES: { x: number; y: number; z: number; k: number }[] = [
  ...TORCHES.map(([x, z]) => ({ x, y: 3.0, z, k: 26 })),
  // A little out from the flame, so the wall behind it is lit, not burnt white.
  ...WALL_TORCHES.map((t) => ({ x: t.x + t.nx * 0.45, y: FLAME_Y, z: t.z + t.nz * 0.45, k: 9 })),
];

/**
 * One statue for each niche, in the order the walk meets them, each with its
 * myth cut into the podium: the thread that gets you through the labyrinth,
 * Heracles's labours, Orpheus losing Eurydice at the edge of the light,
 * Medusa (just before the Medusa project), and the way Daedalus and Icarus
 * got out. Orpheus is Apollo's son, and Icarus falls in the footer.
 *
 * h is the statue's height and w the podium's width, in metres.
 */
const NICHE_ART: { id: string; h: number; w: number; title: string; text: string }[] = [
  {
    id: "ariadne",
    h: 1.1,
    w: 2.3,
    title: "Ariadne",
    text: "She gave Theseus a ball of thread to unwind behind him in the labyrinth. He killed the Minotaur, followed the thread back out, and left her asleep on Naxos.",
  },
  {
    id: "heracles",
    h: 1.45,
    w: 1.2,
    title: "Heracles",
    text: "Son of Zeus, bound to serve King Eurystheus for twelve labours. He strangled the Nemean lion and wore its skin, killed the Hydra, and dragged Cerberus up from the underworld.",
  },
  {
    id: "orpheus",
    h: 2.1,
    w: 1.2,
    title: "Orpheus",
    text: "Son of Apollo, whose songs could move stones. He sang his way into the underworld to bring Eurydice back, if he never looked behind him. At the edge of the light he turned, and lost her.",
  },
  {
    id: "medusa",
    h: 1.05,
    w: 1.2,
    title: "Medusa",
    text: "The one mortal Gorgon, whose gaze turned anyone who met it to stone. Perseus cut off her head while he watched her in Athena's shield.",
  },
  {
    id: "daedalus",
    h: 1.4,
    w: 1.6,
    title: "Daedalus and Icarus",
    text: "Daedalus built the labyrinth for King Minos and was shut inside it. He made wings of feathers and wax for himself and his son. Icarus flew too near the sun, the wax melted, and he fell into the sea.",
  },
];
/** The podium under each statue: its die, and the moulded foot and cap. */
const PODIUM_H = 0.9;
const PODIUM_D = 1.1;
const PODIUM_LIP = 0.07;
/** Texels per metre for the inscriptions. */
const CUT_RES = 720;

/** Lines of text that fit a width, broken at spaces. */
function wrap(g: CanvasRenderingContext2D, text: string, width: number) {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (line && g.measureText(next).width > width) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  // No word alone on the last line: bring one down from the line above.
  const n = lines.length;
  if (n > 1 && !lines[n - 1].includes(" ")) {
    const cut = lines[n - 2].lastIndexOf(" ");
    if (cut > 0) {
      lines[n - 1] = `${lines[n - 2].slice(cut + 1)} ${lines[n - 1]}`;
      lines[n - 2] = lines[n - 2].slice(0, cut);
    }
  }
  return lines;
}

/** A font stack from a CSS custom property on the page, for drawing on a canvas. */
function cssFont(name: string, fallback: string) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

/**
 * The myth, cut lightly into the front of a podium: a transparent texture
 * with each letter drawn twice, a pale edge a hair below a shaded one, so it
 * reads as incised stone rather than print. Drawn again once the web fonts
 * have loaded.
 */
/**
 * Canvas textures are drawn once per visit and kept here. Unmounting the scene
 * still disposes them (that frees the GPU copy); a later mount re-uploads the
 * same canvas instead of drawing it again, which made the scene's set-up a
 * long task in the middle of the scroll.
 */
const CANVASES = new Map<string, CanvasTexture>();
function kept(key: string, make: () => CanvasTexture) {
  let t = CANVASES.get(key);
  if (!t) {
    t = make();
    CANVASES.set(key, t);
  }
  return t;
}

function inscription(look: LabLook, w: number, title: string, text: string) {
  return kept(`cut|${look}|${w}|${title}`, () => drawInscription(look, w, title, text));
}

function drawInscription(look: LabLook, w: number, title: string, text: string) {
  const c = document.createElement("canvas");
  c.width = Math.round(w * CUT_RES);
  c.height = Math.round(PODIUM_H * CUT_RES);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  const [cut, lit] = look === "day" ? ["rgba(30, 38, 62, 0.5)", "rgba(248, 250, 255, 0.55)"] : ["rgba(10, 16, 48, 0.55)", "rgba(226, 234, 255, 0.42)"];
  const draw = () => {
    const g = c.getContext("2d")!;
    g.clearRect(0, 0, c.width, c.height);
    g.textAlign = "center";
    g.textBaseline = "alphabetic";
    const u = CUT_RES / 100; // one centimetre
    const display = cssFont("--font-display", "Georgia, serif");
    const book = cssFont("--font-book", "Georgia, serif");
    const pad = Math.min(12 * u, c.width * 0.1);
    const titleSize = 9.5 * u;
    const bodySize = 6 * u;
    const lead = bodySize * 1.42;
    g.font = `${bodySize}px ${book}`;
    const lines = wrap(g, text, c.width - pad * 2);
    const block = titleSize + 4 * u + lines.length * lead;
    let y = (c.height - block) / 2 + titleSize * 0.8;
    const cutText = (s: string, x: number, yy: number) => {
      g.fillStyle = lit;
      g.fillText(s, x, yy + 0.22 * u);
      g.fillStyle = cut;
      g.fillText(s, x, yy);
    };
    g.font = `${titleSize}px ${display}`;
    g.letterSpacing = `${0.9 * u}px`;
    cutText(title.toUpperCase(), c.width / 2, y);
    g.letterSpacing = "0px";
    // A short rule under the name.
    y += 3 * u;
    g.fillStyle = lit;
    g.fillRect(c.width / 2 - 6 * u, y + 0.2 * u, 12 * u, 0.25 * u);
    g.fillStyle = cut;
    g.fillRect(c.width / 2 - 6 * u, y, 12 * u, 0.25 * u);
    y += 1 * u + lead;
    g.font = `${bodySize}px ${book}`;
    for (const l of lines) {
      cutText(l, c.width / 2, y);
      y += lead;
    }
    t.needsUpdate = true;
  };
  draw();
  document.fonts?.ready.then(draw).catch(() => {});
  return t;
}

/** A box whose texture repeats once every cell (3 m) across and once per wall height. */
function tiledBox(w: number, h: number, d: number, vFrom = 0) {
  const g = new BoxGeometry(w, h, d);
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    uv.setX(i, uv.getX(i) * (w / CELL));
    // vFrom > 0 keeps the top of the texture (the frieze) on a short box such as the lintel.
    uv.setY(i, vFrom + uv.getY(i) * (1 - vFrom));
  }
  return g;
}

/**
 * A flame: a teardrop with its colours drawn in (a pale core, the body, a
 * darker tip), so it reads against a bright wall as well as in the dark.
 */
function flameTexture(colours: [string, string, string]) {
  return kept(`flame|${colours.join()}`, () => drawFlame(colours));
}

function drawFlame([core, body, tip]: [string, string, string]) {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 128;
  const g = c.getContext("2d")!;
  g.beginPath();
  g.moveTo(32, 4);
  g.bezierCurveTo(44, 40, 58, 66, 56, 92);
  g.bezierCurveTo(54, 114, 42, 124, 32, 124);
  g.bezierCurveTo(22, 124, 10, 114, 8, 92);
  g.bezierCurveTo(6, 66, 20, 40, 32, 4);
  g.closePath();
  g.save();
  g.clip();
  // The body, darkening towards the tip.
  const v = g.createLinearGradient(0, 124, 0, 4);
  v.addColorStop(0, body);
  v.addColorStop(0.55, body);
  v.addColorStop(1, tip);
  g.fillStyle = v;
  g.fillRect(0, 0, 64, 128);
  // The core, low in the flame.
  const r = g.createRadialGradient(32, 98, 2, 32, 92, 26);
  r.addColorStop(0, core);
  r.addColorStop(0.6, core);
  r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 128);
  g.restore();
  // Soft edges: fade the outline and the tip.
  g.globalCompositeOperation = "destination-in";
  const a = g.createRadialGradient(32, 92, 6, 32, 76, 64);
  a.addColorStop(0, "rgba(0,0,0,1)");
  a.addColorStop(0.55, "rgba(0,0,0,0.9)");
  a.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = a;
  g.fillRect(0, 0, 64, 128);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

/** One glow canvas, shared by every sprite that uses it. */
function glowTexture() {
  return kept("glow", drawGlow);
}

function drawGlow() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, "rgba(255,255,255,1)");
  r.addColorStop(0.25, "rgba(255,255,255,0.55)");
  r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 64);
  return new CanvasTexture(c);
}

/** The floor plane: the plan's bounds plus room outside the facade. */
const FLOOR = (() => {
  const b = bounds();
  const w = b.maxX - b.minX + 50;
  const d = b.maxZ - b.minZ + 40;
  return { w, d, x: (b.minX + b.maxX) / 2, z: (b.minZ + b.maxZ) / 2 + 12 };
})();

/** A configured copy of a loaded texture (the loaded one is shared through the cache). */
function prepared(src: Texture, aniso: number, repeat?: [number, number]) {
  const t = src.clone();
  t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping;
  t.anisotropy = aniso;
  if (repeat) t.repeat.set(...repeat);
  t.needsUpdate = true;
  return t;
}

/**
 * The scene's stone. glow > 0 makes it give off some of its own texture, for
 * the outside by day: under the sky light alone the marble's baked shading
 * reads grey against the white page, and the facade should look as white as
 * the doors in front of it.
 */
function useMaterials(look: LabLook, floorDepth: number, glow = 0) {
  const [wallSrc, floorSrc] = useTexture(["/textures/lab-wall.webp", "/textures/lab-floor.webp"]);
  // Phones: 4x is plenty at their size, and lighter on a mobile GPU.
  const aniso = useThree((s) => Math.min(window.matchMedia("(max-width: 899px), (pointer: coarse)").matches ? 4 : 8, s.gl.capabilities.getMaxAnisotropy()));
  const m = LOOK[look];
  const mats = useMemo(() => {
    // Floor cells are 3 m, like the walls.
    const floorMap = prepared(floorSrc, aniso, [FLOOR.w / CELL, floorDepth / CELL]);
    const wallMap = prepared(wallSrc, aniso);
    const lit = (c: string, k: number) => new Color(c).multiplyScalar(k);
    return {
      wall: new MeshLambertMaterial({ map: wallMap, color: new Color(m.wall), emissive: lit(m.wall, glow), emissiveMap: glow ? wallMap : null }),
      floor: new MeshLambertMaterial({ map: floorMap, color: new Color(m.floor), emissive: lit(m.floor, glow), emissiveMap: glow ? floorMap : null }),
      stone: new MeshLambertMaterial({ color: new Color(m.wall).multiplyScalar(0.92), emissive: lit(m.wall, glow * 0.8) }),
    };
  }, [wallSrc, floorSrc, aniso, m.wall, m.floor, floorDepth, glow]);
  useEffect(
    () => () =>
      Object.values(mats).forEach((x) => {
        x.map?.dispose();
        x.dispose();
      }),
    [mats],
  );
  return mats;
}

const WALLS = walls();

function placeWalls(mesh: InstancedMesh | null, list: Wall[]) {
  if (!mesh) return;
  const o = new Object3D();
  list.forEach((w, i) => {
    o.position.set(w.x, WALL_H / 2, w.z);
    o.rotation.set(0, w.alongX ? 0 : Math.PI / 2, 0);
    o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
  });
  mesh.instanceMatrix.needsUpdate = true;
  mesh.computeBoundingSphere();
}

/** The floor's two parts meet under the facade: the forecourt outside, the labyrinth's floor inside. */
const FLOOR_IN = { z0: FLOOR.z - FLOOR.d / 2, z1: FACADE_Z };
const FLOOR_OUT = { z0: FACADE_Z, z1: FLOOR.z + FLOOR.d / 2 };

function Walls({ look, face }: { look: LabLook; face: LabLook }) {
  const mats = useMaterials(look, FLOOR_IN.z1 - FLOOR_IN.z0);
  const outside = useMaterials(face, FLOOR_OUT.z1 - FLOOR_OUT.z0, face === "day" ? 1 : 0);
  const geo = useMemo(() => new BoxGeometry(CELL, WALL_H, 0.5), []);
  const plain = useRef<InstancedMesh>(null);
  // Placed again whenever the mesh is rebuilt (a new material or geometry makes
  // a new mesh, whose instances all start at the origin).
  useLayoutEffect(() => placeWalls(plain.current, WALLS), [geo, mats.wall]);
  useEffect(() => () => geo.dispose(), [geo]);

  return (
    <>
      <instancedMesh ref={plain} args={[geo, mats.wall, WALLS.length]} frustumCulled={false} />
      <mesh rotation-x={-Math.PI / 2} position={[FLOOR.x, 0, (FLOOR_IN.z0 + FLOOR_IN.z1) / 2]} material={mats.floor}>
        <planeGeometry args={[FLOOR.w, FLOOR_IN.z1 - FLOOR_IN.z0]} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[FLOOR.x, 0, (FLOOR_OUT.z0 + FLOOR_OUT.z1) / 2]} material={outside.floor}>
        <planeGeometry args={[FLOOR.w, FLOOR_OUT.z1 - FLOOR_OUT.z0]} />
      </mesh>
      <Facade mats={outside} />
      <Columns material={outside.stone} at="door" />
      <Columns material={mats.stone} at="niches" />
    </>
  );
}

/** The entrance: a long wall with a dark doorway under a meander lintel, a cornice and two columns. */
function Facade({ mats }: { mats: ReturnType<typeof useMaterials> }) {
  const door = 3.3;
  const span = 18;
  const geos = useMemo(
    () => ({
      side: tiledBox(span - CELL / 2, WALL_H, 0.8),
      lintel: tiledBox(CELL, WALL_H - door, 0.8, door / WALL_H),
      cornice: new BoxGeometry(span * 2 + 1, 0.32, 1.3),
    }),
    [],
  );
  useEffect(() => () => Object.values(geos).forEach((g) => g.dispose()), [geos]);
  const sideX = (span + CELL / 2) / 2;
  return (
    <group position={[0, 0, FACADE_Z]}>
      <mesh geometry={geos.side} material={mats.wall} position={[-sideX, WALL_H / 2, 0]} />
      <mesh geometry={geos.side} material={mats.wall} position={[sideX, WALL_H / 2, 0]} />
      <mesh geometry={geos.lintel} material={mats.wall} position={[0, door + (WALL_H - door) / 2, 0]} />
      <mesh geometry={geos.cornice} material={mats.stone} position={[0, WALL_H + 0.16, 0.1]} />
    </group>
  );
}

/** Columns flank the doorway (outside, in the facade's stone) and every niche opening (inside). */
function Columns({ material, at }: { material: MeshLambertMaterial; at: "door" | "niches" }) {
  const spots = useMemo(() => {
    if (at === "door")
      return [
        [-2.15, FACADE_Z + 0.75],
        [2.15, FACADE_Z + 0.75],
      ] as [number, number][];
    const s: [number, number][] = [];
    NICHES.forEach((n) => {
      const [x, z] = world(n.cell);
      const [fx, fz] = n.facing;
      // The opening is on the side the niche faces; columns stand at its two edges.
      const ox = x + fx * CELL * 0.5;
      const oz = z + fz * CELL * 0.5;
      s.push([ox + fz * 1.25, oz + fx * 1.25], [ox - fz * 1.25, oz - fx * 1.25]);
    });
    return s;
  }, [at]);
  const shaft = useMemo(() => new CylinderGeometry(0.22, 0.26, WALL_H - 0.6, 18), []);
  const block = useMemo(() => new BoxGeometry(0.7, 0.3, 0.7), []);
  useEffect(
    () => () => {
      shaft.dispose();
      block.dispose();
    },
    [shaft, block],
  );
  const shafts = useRef<InstancedMesh>(null);
  const blocks = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const o = new Object3D();
    spots.forEach(([x, z], i) => {
      o.position.set(x, WALL_H / 2, z);
      o.updateMatrix();
      shafts.current?.setMatrixAt(i, o.matrix);
      // A plinth and a capital for each column.
      o.position.set(x, 0.15, z);
      o.updateMatrix();
      blocks.current?.setMatrixAt(i * 2, o.matrix);
      o.position.set(x, WALL_H - 0.15, z);
      o.updateMatrix();
      blocks.current?.setMatrixAt(i * 2 + 1, o.matrix);
    });
    if (shafts.current) shafts.current.instanceMatrix.needsUpdate = true;
    if (blocks.current) blocks.current.instanceMatrix.needsUpdate = true;
    // Runs again when a new material or geometry rebuilds the meshes (a theme
    // change does): their instances would otherwise all stand at the origin,
    // in the middle of the first corridor.
  }, [spots, material, shaft, block]);
  return (
    <>
      <instancedMesh ref={shafts} args={[shaft, material, spots.length]} frustumCulled={false} />
      <instancedMesh ref={blocks} args={[block, material, spots.length * 2]} frustumCulled={false} />
    </>
  );
}

/** A statue on its podium in each niche, as a lit billboard, with its myth cut into the front. */
function Niches({ look, material }: { look: LabLook; material: MeshLambertMaterial }) {
  const maps = useTexture(NICHE_ART.map((a) => `/images/art/${a.id}-${look}-1x.webp`)) as Texture[];
  const mats = useMemo(
    () =>
      maps.map((src) => {
        const t = src.clone();
        t.colorSpace = SRGBColorSpace;
        t.needsUpdate = true;
        return new MeshLambertMaterial({ map: t, transparent: true, alphaTest: 0.4, side: DoubleSide });
      }),
    [maps],
  );
  const cuts = useMemo(
    () =>
      NICHE_ART.map(
        (a) =>
          new MeshLambertMaterial({
            map: inscription(look, a.w, a.title, a.text),
            transparent: true,
            depthWrite: false,
            polygonOffset: true,
            polygonOffsetFactor: -1,
          }),
      ),
    [look],
  );
  useEffect(
    () => () =>
      [...mats, ...cuts].forEach((m) => {
        m.map?.dispose();
        m.dispose();
      }),
    [mats, cuts],
  );
  const top = PODIUM_H + PODIUM_LIP;
  return (
    <>
      {NICHES.map((n, i) => {
        const a = NICHE_ART[i % NICHE_ART.length];
        const [x, z] = world(n.cell);
        const img = maps[i % maps.length].image as { width: number; height: number };
        const aspect = img.width / img.height;
        // As tall as asked, but never wider than the podium.
        const h = Math.min(a.h, (a.w + PODIUM_LIP) / aspect);
        const yaw = Math.atan2(n.facing[0], n.facing[1]);
        const wide = a.w + PODIUM_LIP * 2;
        return (
          <group key={i} position={[x, 0, z]} rotation-y={yaw}>
            <mesh position={[0, PODIUM_LIP / 2, 0]} material={material}>
              <boxGeometry args={[wide, PODIUM_LIP, PODIUM_D + PODIUM_LIP * 2]} />
            </mesh>
            <mesh position={[0, PODIUM_H / 2, 0]} material={material}>
              <boxGeometry args={[a.w, PODIUM_H, PODIUM_D]} />
            </mesh>
            <mesh position={[0, PODIUM_H + PODIUM_LIP / 2, 0]} material={material}>
              <boxGeometry args={[wide, PODIUM_LIP, PODIUM_D + PODIUM_LIP * 2]} />
            </mesh>
            <mesh position={[0, PODIUM_H / 2, PODIUM_D / 2 + 0.002]} material={cuts[i % cuts.length]}>
              <planeGeometry args={[a.w, PODIUM_H]} />
            </mesh>
            <mesh position={[0, top + h / 2, 0]} material={mats[i % mats.length]}>
              <planeGeometry args={[h * aspect, h]} />
            </mesh>
          </group>
        );
      })}
    </>
  );
}

/**
 * Torches: a glow at each corner. Lights are expensive, so only the two
 * torches nearest the camera carry a real light, plus a dim lantern that
 * walks with the camera and the daylight at the way out.
 */
function Torches({ look }: { look: LabLook }) {
  const tex = useMemo(() => glowTexture(), []);
  useEffect(() => () => tex.dispose(), [tex]);
  const color = LOOK[look].torch;
  return (
    <>
      {TORCHES.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <sprite
            name="torch-glow"
            position={[0, 3.12, 0]}
            scale={[1.4, 1.4, 1]}
            userData={{ base: 1.4 }}
          >
            <spriteMaterial map={tex} color={color} opacity={0.55} blending={AdditiveBlending} depthWrite={false} transparent toneMapped={false} />
          </sprite>
        </group>
      ))}
    </>
  );
}

/**
 * Wall torches in iron brackets along the corridors: a back plate, an arm
 * angled out from the wall, a cup, and a flickering flame with its glow. The
 * iron is two instanced meshes; the flames are sprites. They add no lights of
 * their own: the Rig gives the real lights to the two torches nearest the
 * camera, wall torches included.
 */
function WallTorches({ look }: { look: LabLook }) {
  const flame = useMemo(() => flameTexture(LOOK[look].flame), [look]);
  const glow = useMemo(() => glowTexture(), []);
  const iron = useMemo(() => new MeshLambertMaterial({ color: new Color(LOOK[look].iron) }), [look]);
  const geos = useMemo(
    () => ({
      plate: new BoxGeometry(0.2, 0.42, 0.05),
      arm: new CylinderGeometry(0.03, 0.035, 0.5, 8),
      cup: new CylinderGeometry(0.12, 0.06, 0.16, 12, 1, true),
    }),
    [],
  );
  useEffect(
    () => () => {
      flame.dispose();
      glow.dispose();
      iron.dispose();
      Object.values(geos).forEach((g) => g.dispose());
    },
    [flame, glow, iron, geos],
  );
  const plates = useRef<InstancedMesh>(null);
  const arms = useRef<InstancedMesh>(null);
  const cups = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const o = new Object3D();
    WALL_TORCHES.forEach((t, i) => {
      const yaw = Math.atan2(t.nx, t.nz); // local +z points out of the wall
      // The plate sits on the wall face, behind the flame.
      o.position.set(t.x - t.nx * 0.4, FLAME_Y - 0.5, t.z - t.nz * 0.4);
      o.rotation.set(0, yaw, 0);
      o.updateMatrix();
      plates.current?.setMatrixAt(i, o.matrix);
      // The arm leans out from the plate to the cup.
      o.position.set(t.x - t.nx * 0.2, FLAME_Y - 0.36, t.z - t.nz * 0.2);
      o.rotation.set(0, yaw, 0);
      o.rotateX(0.85);
      o.updateMatrix();
      arms.current?.setMatrixAt(i, o.matrix);
      o.position.set(t.x, FLAME_Y - 0.2, t.z);
      o.rotation.set(0, 0, 0);
      o.updateMatrix();
      cups.current?.setMatrixAt(i, o.matrix);
    });
    for (const m of [plates.current, arms.current, cups.current]) if (m) m.instanceMatrix.needsUpdate = true;
  }, [iron, geos]);
  const n = WALL_TORCHES.length;
  return (
    <>
      <instancedMesh ref={plates} args={[geos.plate, iron, n]} frustumCulled={false} />
      <instancedMesh ref={arms} args={[geos.arm, iron, n]} frustumCulled={false} />
      <instancedMesh ref={cups} args={[geos.cup, iron, n]} frustumCulled={false} />
      {WALL_TORCHES.map((t, i) => (
        <group key={i} position={[t.x, FLAME_Y, t.z]}>
          <sprite name="torch-flame" position={[0, 0.08, 0]} scale={[FLAME_W, FLAME_H, 1]}>
            <spriteMaterial map={flame} depthWrite={false} transparent toneMapped={false} />
          </sprite>
          <sprite name="torch-glow" position={[0, 0.02, 0]} scale={[0.85, 0.85, 1]} userData={{ base: 0.85 }}>
            <spriteMaterial map={glow} color={LOOK[look].torch} opacity={0.32} blending={AdditiveBlending} depthWrite={false} transparent toneMapped={false} />
          </sprite>
        </group>
      ))}
    </>
  );
}

/**
 * The way out at the end of the final corridor: an opening full of light. It
 * ignores the fog, so from far off it is a bright slot at the vanishing
 * point; a glow blooms around it and real light spills onto the walls as the
 * camera nears. Its colour is set each frame by the Rig.
 */
function Daylight({ bloom }: { bloom: boolean }) {
  const tex = useMemo(() => glowTexture(), []);
  useEffect(() => () => tex.dispose(), [tex]);
  const [x, z] = EXIT;
  return (
    <>
      <mesh name="daylight" position={[x + 0.25, WALL_H / 2, z]} rotation-y={-Math.PI / 2}>
        <planeGeometry args={[CELL + 0.8, WALL_H + 0.4]} />
        <meshBasicMaterial color="#ffffff" fog={false} toneMapped={false} />
      </mesh>
      {/* Bloom: drawn over the walls, as a bright light glares past what stands
          in front of it, but never over the sky (the Ceiling is drawn after it). */}
      {bloom ? (
        <sprite name="daylight-glow" position={[x - 0.2, WALL_H * 0.45, z]} scale={[7, 7, 1]} renderOrder={10}>
          <spriteMaterial map={tex} color="#f6f8ff" opacity={0.4} blending={AdditiveBlending} depthWrite={false} depthTest={false} transparent fog={false} toneMapped={false} />
        </sprite>
      ) : null}
      <pointLight name="daylight-light" position={[x - 1.2, 2.8, z]} color="#eef2ff" intensity={0} distance={24} decay={1.3} />
    </>
  );
}

/** Where the ceiling stops: the inner face of the facade, and a little past the way out. */
const CEILING = (() => {
  const b = bounds();
  const x0 = b.minX - CELL;
  const x1 = Math.max(b.maxX, EXIT[0]) + 2 * CELL;
  const z0 = b.minZ - CELL;
  const z1 = FACADE_Z - 0.4;
  return { w: x1 - x0, d: z1 - z0, x: (x0 + x1) / 2, z: (z0 + z1) / 2 };
})();

/**
 * A ceiling over the walls, in the sky's own dark, so the sky inside stays
 * black whatever is drawn before it. It goes in the transparent pass, after
 * the bloom (renderOrder), and tests depth: where a wall stands in front of
 * it the bloom's glare stays on the wall; where only sky is behind, the
 * ceiling paints over it. Without it the additive glare turned the sky over
 * the last corridor grey as the light grew.
 */
function Ceiling({ color }: { color: string }) {
  return (
    <mesh position={[CEILING.x, WALL_H, CEILING.z]} rotation-x={Math.PI / 2} renderOrder={11}>
      <planeGeometry args={[CEILING.w, CEILING.d]} />
      <meshBasicMaterial color={color} transparent opacity={1} fog={false} toneMapped={false} />
    </mesh>
  );
}

const idle = () =>
  new Promise<void>((resolve) => {
    if (window.requestIdleCallback) window.requestIdleCallback(() => resolve(), { timeout: 400 });
    else window.setTimeout(resolve, 16);
  });

/**
 * Gets everything ready while the scene is still off screen (the canvas is
 * faded out until ready), so nothing stalls the first time it comes into
 * view, in small steps with idle time between them rather than one long
 * frame: each texture is uploaded in its own idle task, then every program is
 * compiled in parallel (KHR_parallel_shader_compile) without blocking, then
 * one frame is drawn with everything shown and nothing culled. The draw
 * matters on Windows, where ANGLE finishes some shaders only at their first
 * real use. The scene's meshes stay hidden until then, so R3F's own first
 * frames cannot compile them synchronously; the lights are never hidden, so
 * the programs compiled here are the ones the real frames use.
 */
async function warm(gl: WebGLRenderer, scene: Scene, camera: Camera, content: Object3D, live: () => boolean) {
  const textures = new Set<Texture>();
  scene.traverse((o) => {
    const m = (o as Mesh).material as (MeshStandardMaterial & { map?: Texture | null; emissiveMap?: Texture | null }) | undefined;
    if (!m || Array.isArray(m)) return;
    if (m.map) textures.add(m.map);
    if (m.emissiveMap) textures.add(m.emissiveMap);
  });
  for (const t of textures) {
    await idle();
    if (!live()) return false;
    gl.initTexture(t);
  }
  const shown: Object3D[] = [];
  const culled: Object3D[] = [];
  const expose = () => {
    scene.traverse((o) => {
      if (!o.visible) shown.push(o);
      if (o.frustumCulled) culled.push(o);
    });
    for (const o of shown) o.visible = true;
    for (const o of culled) o.frustumCulled = false;
  };
  const restore = () => {
    for (const o of shown) o.visible = false;
    for (const o of culled) o.frustumCulled = true;
    shown.length = 0;
    culled.length = 0;
  };
  await idle();
  if (!live()) return false;
  expose();
  const compiling = gl.compileAsync(scene, camera);
  restore();
  await compiling.catch(() => {});
  await idle();
  if (!live()) return false;
  expose();
  gl.render(scene, camera);
  restore();
  content.visible = true;
  return true;
}

/* Scratch colours for the frame loop. */
const OUT = new Color();
const INN = new Color();
const DAY = new Color();
const SKY = new Color();

const ramp = (t: number, a: number, b: number) => MathUtils.smoothstep(t, a, b);

/**
 * Moves the camera along the script and sets everything that depends on it:
 * the fog, the torch lights, the lantern and the daylight at the way out.
 *
 * The sky (the background, and the fog's colour) is the labyrinth's dark
 * from the first frame, outside as well as in. It used to start as the page's
 * light ground and darken as the camera crossed the threshold, so the first
 * corridor opened under a white, then grey, ceiling that turned black a
 * moment later. Outside, only the fog's distance changes: none on the facade,
 * closing in inside.
 */
function Rig({ drive, look, face, exit }: { drive: RefObject<LabDrive>; look: LabLook; face: LabLook; exit: string }) {
  useFrame((state) => {
    const { camera, scene } = state;
    const f = frameAt(drive.current?.p ?? 0, liveScript());
    camera.position.set(f.cam.x, EYE, f.cam.z);
    camera.rotation.set(f.cam.pitch, f.cam.yaw, 0, "YXZ");

    INN.set(LOOK[look].inside);
    if (!(scene.fog instanceof Fog)) scene.fog = new Fog(INN, 30, 90);
    if (!(scene.background instanceof Color)) scene.background = new Color();
    scene.background.copy(INN);
    scene.fog.color.copy(INN);
    scene.fog.near = MathUtils.lerp(30, 3, f.inside);
    scene.fog.far = MathUtils.lerp(90, 26, f.inside);

    const lantern = scene.getObjectByName("lantern") as PointLight | undefined;
    if (lantern) {
      lantern.position.set(f.cam.x, EYE + 0.6, f.cam.z);
      lantern.intensity = MathUtils.lerp(0, 9, f.inside);
    }
    // Daylight on the facade outside; only a little of it reaches inside.
    // Its colour turns from the page's light outside to the labyrinth's inside.
    const hemi = scene.getObjectByName("sky") as HemisphereLight | undefined;
    if (hemi) {
      const [o, i] = [LOOK[face].hemi, LOOK[look].hemi];
      hemi.color.set(o[0]).lerp(SKY.set(i[0]), f.inside);
      hemi.groundColor.set(o[1]).lerp(SKY.set(i[1]), f.inside);
      hemi.intensity = MathUtils.lerp(o[2] * 1.6, i[2] * 0.6, f.inside);
    }
    // The doorway stays dark until the camera walks through it.
    const veil = scene.getObjectByName("veil") as Mesh | undefined;
    if (veil) {
      const m = veil.material as MeshBasicMaterial;
      m.color.copy(INN);
      m.opacity = MathUtils.clamp(1 - f.inside * 1.8, 0, 1);
      veil.visible = m.opacity > 0.01;
      // While the veil hides the doorway, the furnishings inside are not
      // drawn at all (the walls stay, they give the facade its depth).
      const inner = scene.getObjectByName("interior");
      if (inner) inner.visible = m.opacity < 0.995;
    }
    // The two torches nearest the camera (niche or wall) carry the real lights.
    const near = ALL_TORCHES.map((t) => ({ ...t, d: Math.hypot(t.x - f.cam.x, t.z - f.cam.z) })).sort((u, v) => u.d - v.d);
    const time = state.clock.elapsedTime;
    for (let j = 0; j < 2; j++) {
      const light = scene.getObjectByName(`torch-light-${j}`) as PointLight | undefined;
      if (!light) continue;
      light.position.set(near[j].x, near[j].y, near[j].z);
      const flicker = 1 + 0.06 * Math.sin(time * 11 + j * 2.1);
      light.intensity = near[j].k * flicker * MathUtils.clamp(1.4 - near[j].d / 16, 0, 1) * f.inside;
    }
    // A small flicker, only while frames are being drawn anyway.
    let i = 0;
    let k = 0;
    scene.traverse((o) => {
      if (o.name === "torch-glow") {
        const base = (o.userData.base as number | undefined) ?? 1;
        (o as Sprite).scale.setScalar(base * (1 + 0.05 * Math.sin(time * 9 + i * 1.7) + 0.03 * Math.sin(time * 23 + i)));
        i++;
      } else if (o.name === "torch-flame") {
        const w = 1 + 0.08 * Math.sin(time * 13 + k * 2.3);
        (o as Sprite).scale.set(FLAME_W * w, FLAME_H * (1 + 0.1 * Math.sin(time * 17 + k * 1.3)), 1);
        k++;
      }
    });

    // The way out: white-hot from afar, settling into the next section's
    // ground as it fills the frame.
    const day = scene.getObjectByName("daylight") as Mesh | undefined;
    if (day) {
      DAY.set("#ffffff").lerp(OUT.set(exit), ramp(f.light, 0.5, 0.94));
      (day.material as MeshBasicMaterial).color.copy(DAY);
    }
    const bloom = scene.getObjectByName("daylight-glow") as Sprite | undefined;
    if (bloom) {
      bloom.material.opacity = (0.4 + 0.6 * ramp(f.light, 0, 0.45)) * (1 - ramp(f.light, 0.7, 0.92));
      bloom.scale.setScalar(7 + 7 * f.light);
    }
    const spill = scene.getObjectByName("daylight-light") as PointLight | undefined;
    if (spill) spill.intensity = 6 + 44 * ramp(f.light, 0, 0.7);
  });

  return (
    <>
      <pointLight name="lantern" color={LOOK[look].torch} intensity={0} distance={10} decay={1.5} />
      {/* The two torch lights, kept out of the interior group so hiding it
          never changes the number of lights (that recompiles every shader). */}
      <pointLight name="torch-light-0" color={LOOK[look].torch} intensity={0} distance={16} decay={1.6} />
      <pointLight name="torch-light-1" color={LOOK[look].torch} intensity={0} distance={16} decay={1.6} />
      <mesh name="veil" position={[0, WALL_H / 2, FACADE_Z - 2.2]}>
        <planeGeometry args={[CELL, WALL_H]} />
        <meshBasicMaterial transparent depthWrite={false} fog={false} />
      </mesh>
    </>
  );
}

function Ready({ onReady, content }: { onReady?: () => void; content: RefObject<Group | null> }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    let alive = true;
    let id = 0;
    const group = content.current;
    if (!group) return;
    void warm(gl, scene, camera, group, () => alive).then((done) => {
      if (!done || !alive) return;
      invalidate();
      id = requestAnimationFrame(() => onReady?.());
    });
    return () => {
      alive = false;
      cancelAnimationFrame(id);
    };
  }, [gl, scene, camera, invalidate, onReady, content]);
  return null;
}

/**
 * Keeps the walk smooth on a slow or throttled device (Low Power Mode caps a
 * phone at 30 frames a second and slows the GPU): while the scroll drives the
 * scene, frames that keep arriving late step the pixel ratio down, at most
 * twice. It never steps back up, so the picture does not flicker between sizes.
 */
function Quality({ floor }: { floor: number }) {
  const setDpr = useThree((s) => s.setDpr);
  const seen = useRef({ last: 0, slow: 0, fast: 0, steps: 0 });
  useFrame((state) => {
    const q = seen.current;
    const now = performance.now();
    const gap = now - q.last;
    q.last = now;
    // Only frames drawn back to back while scrolling say anything about speed.
    if (gap > 250 || q.steps >= 2) return;
    if (gap > 45) q.slow++;
    else q.fast++;
    if (q.slow + q.fast < 24) return;
    if (q.slow > 12) {
      const next = Math.max(floor, state.viewport.dpr * 0.8);
      if (next < state.viewport.dpr - 0.01) {
        setDpr(next);
        q.steps++;
      } else q.steps = 2;
    }
    q.slow = 0;
    q.fast = 0;
  });
  return null;
}

/**
 * The 3D labyrinth (BRIEF-v2 section 8). Renders on demand: the stage asks
 * for a frame when the scroll moves, so an idle page draws nothing. Phones
 * get a lighter scene: a lower pixel ratio and no antialiasing. The niche
 * statues stay, so the walk still meets them.
 */
export default function LabyrinthScene({
  drive,
  look,
  light = false,
  bloom = true,
  className,
  kickRef,
  onReady,
  exit,
}: {
  drive: RefObject<LabDrive>;
  look: LabLook;
  /** The next section's ground colour: the daylight settles into it. */
  exit: string;
  /** Phones: the lighter scene. */
  light?: boolean;
  /** The glare around the way out. Off on phones (MOBILE_QUERY, lib/motion.ts). */
  bloom?: boolean;
  className?: string;
  kickRef?: RefObject<(() => void) | null>;
  onReady?: () => void;
}) {
  // The labyrinth is always lit as at night; the page's theme dresses only the outside.
  const inside: LabLook = "night";
  const m = LOOK[look];
  const content = useRef<Group>(null);
  return (
    <Canvas
      className={className}
      frameloop="demand"
      resize={{ scroll: false, debounce: { scroll: 0, resize: 100 } }}
      dpr={light ? [1, 1.25] : [1, 2]}
      gl={{ antialias: !light, alpha: false, preserveDrawingBuffer: false }}
      camera={{ fov: light ? 62 : 55, near: 0.1, far: 120, position: [0, EYE, FACADE_Z + 8] }}
      onCreated={(s) => {
        // Dark before the Rig's first frame too: nothing light is ever drawn as the sky.
        s.gl.setClearColor(LOOK[inside].inside, 1);
        s.scene.background = new Color(LOOK[inside].inside);
        if (kickRef) kickRef.current = () => s.invalidate();
      }}
      aria-hidden="true"
    >
      <hemisphereLight name="sky" args={m.hemi} />
      <Quality floor={light ? 0.75 : 1} />
      <Rig drive={drive} look={inside} face={look} exit={exit} />
      {/* Phones: no bloom. Its additive glare, at a phone's low pixel ratio
          and without antialiasing, broke into specks on the walls; the
          light there is drawn on the stage (.lab-light, LabyrinthStage.tsx). */}
      <Daylight bloom={bloom} />
      <Ceiling color={LOOK[inside].inside} />
      <Suspense fallback={null}>
        {/* Hidden until warm() has it ready (see Ready). */}
        <group ref={content} visible={false}>
          <Walls look={inside} face={look} />
          <group name="interior">
            <Torches look={inside} />
            <WallTorches look={inside} />
            <NicheSet look={inside} />
          </group>
        </group>
        <Ready onReady={onReady} content={content} />
      </Suspense>
    </Canvas>
  );
}

function NicheSet({ look }: { look: LabLook }) {
  const stone = useMemo(() => new MeshLambertMaterial({ color: new Color(LOOK[look].wall).multiplyScalar(0.85) }), [look]);
  useEffect(() => () => stone.dispose(), [stone]);
  return <Niches look={look} material={stone} />;
}

export const CORNER_COUNT = CORNERS.length;

/**
 * Work the scene needs before it can mount, done ahead in idle time, one
 * piece per idle task: its textures fetched and decoded, and its canvas
 * textures (the inscriptions, the flame and the glow) drawn. The labyrinth is
 * always lit as at night inside.
 */
export async function prepareLabyrinth() {
  const inside: LabLook = "night";
  useTexture.preload(["/textures/lab-wall.webp", "/textures/lab-floor.webp"]);
  useTexture.preload(NICHE_ART.map((a) => `/images/art/${a.id}-${inside}-1x.webp`));
  const steps: Array<() => unknown> = [
    () => glowTexture(),
    () => flameTexture(LOOK[inside].flame),
    ...NICHE_ART.map((a) => () => inscription(inside, a.w, a.title, a.text)),
  ];
  for (const step of steps) {
    await idle();
    step();
  }
}
