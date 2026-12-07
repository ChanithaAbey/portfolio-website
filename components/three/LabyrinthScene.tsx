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
  type Scene,
  type WebGLRenderer,
} from "three";
import { CELL, CORNERS, EXIT, EYE, FACADE_Z, NICHES, TORCHES, WALL_H, WALL_TORCHES, bounds, frameAt, walls, world, type Wall } from "@/lib/labyrinth";

export type LabLook = "day" | "night";

/** What the page feeds the scene each frame, without re-rendering React. */
export type LabDrive = { p: number };

/**
 * Day: warm marble lit by torches. Night: cobalt-tinted walls and pale blue
 * torches (BRIEF-v2 section 8). Inside is always dark; outside the facade is
 * the page's neutral ground, read from the CSS tokens.
 */
const LOOK: Record<LabLook, { wall: string; floor: string; inside: string; torch: string; flame: [string, string, string]; iron: string; marble: string; hemi: [string, string, number] }> = {
  day: { wall: "#f4f1ea", floor: "#bdb7ad", inside: "#0e0d0c", torch: "#ffd3a3", flame: ["#fff4d6", "#ffa53a", "#e8551a"], iron: "#2b2622", marble: "#e4e1da", hemi: ["#fffaf2", "#35312d", 0.55] },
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

const NICHE_ART = ["amphora", "hermes", "horse", "vulcan", "mask"];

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
function flameTexture([core, body, tip]: [string, string, string]) {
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

function glowTexture() {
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

function useMaterials(look: LabLook) {
  const [wallSrc, inscribedSrc, floorSrc] = useTexture(["/textures/lab-wall.webp", "/textures/lab-wall-inscribed.webp", "/textures/lab-floor.webp"]);
  const aniso = useThree((s) => Math.min(8, s.gl.capabilities.getMaxAnisotropy()));
  const m = LOOK[look];
  const mats = useMemo(() => {
    // Floor cells are 3 m, like the walls.
    const floorMap = prepared(floorSrc, aniso, [FLOOR.w / CELL, FLOOR.d / CELL]);
    return {
      wall: new MeshLambertMaterial({ map: prepared(wallSrc, aniso), color: new Color(m.wall) }),
      inscribed: new MeshLambertMaterial({ map: prepared(inscribedSrc, aniso), color: new Color(m.wall) }),
      floor: new MeshLambertMaterial({ map: floorMap, color: new Color(m.floor) }),
      stone: new MeshLambertMaterial({ color: new Color(m.wall).multiplyScalar(0.92) }),
    };
  }, [wallSrc, inscribedSrc, floorSrc, aniso, m.wall, m.floor]);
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

const PLAIN_WALLS = walls().filter((w) => !w.inscribed);
const CARVED_WALLS = walls().filter((w) => w.inscribed);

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

function Walls({ look }: { look: LabLook }) {
  const mats = useMaterials(look);
  const geo = useMemo(() => new BoxGeometry(CELL, WALL_H, 0.5), []);
  const plain = useRef<InstancedMesh>(null);
  const carved = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    placeWalls(plain.current, PLAIN_WALLS);
    placeWalls(carved.current, CARVED_WALLS);
  }, []);
  useEffect(() => () => geo.dispose(), [geo]);

  return (
    <>
      <instancedMesh ref={plain} args={[geo, mats.wall, PLAIN_WALLS.length]} frustumCulled={false} />
      <instancedMesh ref={carved} args={[geo, mats.inscribed, CARVED_WALLS.length]} frustumCulled={false} />
      <mesh rotation-x={-Math.PI / 2} position={[FLOOR.x, 0, FLOOR.z]} material={mats.floor}>
        <planeGeometry args={[FLOOR.w, FLOOR.d]} />
      </mesh>
      <Facade mats={mats} />
      <Columns material={mats.stone} />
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

/** Columns flank the doorway and every niche opening. */
function Columns({ material }: { material: MeshLambertMaterial }) {
  const spots = useMemo(() => {
    const s: [number, number][] = [
      [-2.15, FACADE_Z + 0.75],
      [2.15, FACADE_Z + 0.75],
    ];
    NICHES.forEach((n) => {
      const [x, z] = world(n.cell);
      const [fx, fz] = n.facing;
      // The opening is on the side the niche faces; columns stand at its two edges.
      const ox = x + fx * CELL * 0.5;
      const oz = z + fz * CELL * 0.5;
      s.push([ox + fz * 1.25, oz + fx * 1.25], [ox - fz * 1.25, oz - fx * 1.25]);
    });
    return s;
  }, []);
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
  }, [spots]);
  return (
    <>
      <instancedMesh ref={shafts} args={[shaft, material, spots.length]} frustumCulled={false} />
      <instancedMesh ref={blocks} args={[block, material, spots.length * 2]} frustumCulled={false} />
    </>
  );
}

/** An artefact on a plinth in each niche, as a lit billboard. */
function Niches({ look, material }: { look: LabLook; material: MeshLambertMaterial }) {
  const maps = useTexture(NICHE_ART.map((id) => `/images/art/${id}-${look}-1x.webp`)) as Texture[];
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
  useEffect(
    () => () =>
      mats.forEach((m) => {
        m.map?.dispose();
        m.dispose();
      }),
    [mats],
  );
  return (
    <>
      {NICHES.map((n, i) => {
        const [x, z] = world(n.cell);
        const t = maps[i % maps.length];
        const img = t.image as { width: number; height: number };
        const aspect = img.width / img.height;
        const h = aspect > 0.9 ? 1.1 : 2.1;
        const yaw = Math.atan2(n.facing[0], n.facing[1]);
        return (
          <group key={i} position={[x, 0, z]} rotation-y={yaw}>
            <mesh position={[0, 0.45, 0]} material={material}>
              <boxGeometry args={[1.1, 0.9, 1.1]} />
            </mesh>
            <mesh position={[0, 0.9 + h / 2, 0]} material={mats[i % mats.length]}>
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
  }, []);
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
function Daylight() {
  const tex = useMemo(() => glowTexture(), []);
  useEffect(() => () => tex.dispose(), [tex]);
  const [x, z] = EXIT;
  return (
    <>
      <mesh name="daylight" position={[x + 0.25, WALL_H / 2, z]} rotation-y={-Math.PI / 2}>
        <planeGeometry args={[CELL + 0.8, WALL_H + 0.4]} />
        <meshBasicMaterial color="#ffffff" fog={false} toneMapped={false} />
      </mesh>
      {/* Bloom: drawn over the walls, as a bright light glares past what stands in front of it. */}
      <sprite name="daylight-glow" position={[x - 0.2, WALL_H * 0.45, z]} scale={[7, 7, 1]} renderOrder={10}>
        <spriteMaterial map={tex} color="#fffaf0" opacity={0.4} blending={AdditiveBlending} depthWrite={false} depthTest={false} transparent fog={false} toneMapped={false} />
      </sprite>
      <pointLight name="daylight-light" position={[x - 1.2, 2.8, z]} color="#fff6e8" intensity={0} distance={24} decay={1.3} />
    </>
  );
}

/**
 * Compiles every material, uploads every texture and draws one frame with
 * everything shown and nothing culled, while the scene is still off screen
 * (the canvas is faded out until ready), so nothing stalls the first time it
 * comes into view. The draw matters on Windows, where ANGLE finishes some
 * shaders only at their first real use.
 */
function warm(gl: WebGLRenderer, scene: Scene, camera: Camera) {
  const shown: Object3D[] = [];
  const culled: Object3D[] = [];
  scene.traverse((o) => {
    if (!o.visible) shown.push(o);
    if (o.frustumCulled) culled.push(o);
    const m = (o as Mesh).material as (MeshStandardMaterial & { map?: Texture | null }) | undefined;
    if (m && !Array.isArray(m) && m.map) gl.initTexture(m.map);
  });
  for (const o of shown) o.visible = true;
  for (const o of culled) o.frustumCulled = false;
  gl.compile(scene, camera);
  gl.render(scene, camera);
  for (const o of shown) o.visible = false;
  for (const o of culled) o.frustumCulled = true;
}

/* Scratch colours for the frame loop. */
const OUT = new Color();
const INN = new Color();
const MIX = new Color();
const DAY = new Color();

const ramp = (t: number, a: number, b: number) => MathUtils.smoothstep(t, a, b);

/**
 * Moves the camera along the script and sets everything that depends on it:
 * the fog and background (the page's ground outside, dark inside), the
 * torch lights, the lantern and the daylight at the way out.
 */
function Rig({ drive, look, outside, exit }: { drive: RefObject<LabDrive>; look: LabLook; outside: string; exit: string }) {
  useFrame((state) => {
    const { camera, scene } = state;
    const f = frameAt(drive.current?.p ?? 0);
    camera.position.set(f.cam.x, EYE, f.cam.z);
    camera.rotation.set(f.cam.pitch, f.cam.yaw, 0, "YXZ");

    // Outside: the page's ground and no fog; inside: dark, with fog closing in.
    OUT.set(outside);
    INN.set(LOOK[look].inside);
    MIX.copy(OUT).lerp(INN, f.inside);
    if (!(scene.fog instanceof Fog)) scene.fog = new Fog(MIX, 30, 90);
    if (!(scene.background instanceof Color)) scene.background = new Color();
    scene.background.copy(MIX);
    scene.fog.color.copy(MIX);
    scene.fog.near = MathUtils.lerp(30, 3, f.inside);
    scene.fog.far = MathUtils.lerp(90, 26, f.inside);

    const lantern = scene.getObjectByName("lantern") as PointLight | undefined;
    if (lantern) {
      lantern.position.set(f.cam.x, EYE + 0.6, f.cam.z);
      lantern.intensity = MathUtils.lerp(0, 9, f.inside);
    }
    // Daylight on the facade outside; only a little of it reaches inside.
    const hemi = scene.getObjectByName("sky") as HemisphereLight | undefined;
    if (hemi) hemi.intensity = LOOK[look].hemi[2] * MathUtils.lerp(1.6, 0.6, f.inside);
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
      <pointLight name="lantern" color={look === "day" ? "#fff4e6" : LOOK[look].torch} intensity={0} distance={10} decay={1.5} />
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

function Ready({ onReady }: { onReady?: () => void }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    let id = requestAnimationFrame(() => {
      warm(gl, scene, camera);
      invalidate();
      id = requestAnimationFrame(() => onReady?.());
    });
    return () => cancelAnimationFrame(id);
  }, [gl, scene, camera, invalidate, onReady]);
  return null;
}

/**
 * The 3D labyrinth (BRIEF-v2 section 8). Renders on demand: the stage asks
 * for a frame when the scroll moves, so an idle page draws nothing. Phones
 * get a lighter scene: a lower pixel ratio, no antialiasing and no niche art.
 */
export default function LabyrinthScene({
  drive,
  look,
  outside,
  light = false,
  className,
  kickRef,
  onReady,
  exit,
}: {
  drive: RefObject<LabDrive>;
  look: LabLook;
  /** The page's neutral ground colour, seen around the facade. */
  outside: string;
  /** The next section's ground colour: the daylight settles into it. */
  exit: string;
  /** Phones: the lighter scene. */
  light?: boolean;
  className?: string;
  kickRef?: RefObject<(() => void) | null>;
  onReady?: () => void;
}) {
  const m = LOOK[look];
  return (
    <Canvas
      className={className}
      frameloop="demand"
      resize={{ scroll: false, debounce: { scroll: 0, resize: 100 } }}
      dpr={light ? [1, 1.5] : [1, 2]}
      gl={{ antialias: !light, alpha: false, preserveDrawingBuffer: false }}
      camera={{ fov: light ? 62 : 55, near: 0.1, far: 120, position: [0, EYE, FACADE_Z + 8] }}
      onCreated={(s) => {
        if (kickRef) kickRef.current = () => s.invalidate();
      }}
      aria-hidden="true"
    >
      <hemisphereLight name="sky" args={m.hemi} />
      <Rig drive={drive} look={look} outside={outside} exit={exit} />
      <Daylight />
      <Suspense fallback={null}>
        <Walls look={look} />
        <group name="interior">
          <Torches look={look} />
          <WallTorches look={look} />
          {light ? null : <NicheSet look={look} />}
        </group>
        <Ready onReady={onReady} />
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
