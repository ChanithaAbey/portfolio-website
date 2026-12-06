"use client";

import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF, useTexture } from "@react-three/drei";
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
  type Group,
  type Mesh,
  type PointLight,
  type Sprite,
  type Texture,
  Vector3,
  type Camera,
  type Scene,
  type WebGLRenderer,
} from "three";
import { CELL, CORNERS, EYE, FACADE_Z, MINOTAUR_AT, NICHES, TORCHES, WALL_H, bounds, frameAt, walls, world, type Wall } from "@/lib/labyrinth";

export type LabLook = "day" | "night";

/** What the page feeds the scene each frame, without re-rendering React. */
export type LabDrive = { p: number };

/**
 * Day: warm marble lit by torches. Night: cobalt-tinted walls and pale blue
 * torches (BRIEF-v2 section 8). Inside is always dark; outside the facade is
 * the page's neutral ground, read from the CSS tokens.
 */
const LOOK: Record<LabLook, { wall: string; floor: string; inside: string; torch: string; marble: string; hemi: [string, string, number] }> = {
  day: { wall: "#f4f1ea", floor: "#bdb7ad", inside: "#0e0d0c", torch: "#ffd3a3", marble: "#e4e1da", hemi: ["#fffaf2", "#35312d", 0.55] },
  night: { wall: "#a9b8ee", floor: "#74809f", inside: "#060a18", torch: "#a8c2ff", marble: "#c9d6ff", hemi: ["#c6d4ff", "#0c1230", 0.45] },
};

const NICHE_ART = ["amphora", "hermes", "horse", "vulcan", "mask"];
const MINOTAUR_H = 4.6;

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
 * walks with the camera and a lamp under the Minotaur.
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
          >
            <spriteMaterial map={tex} color={color} opacity={0.55} blending={AdditiveBlending} depthWrite={false} transparent toneMapped={false} />
          </sprite>
        </group>
      ))}
      <pointLight name="torch-light-0" color={color} intensity={0} distance={16} decay={1.6} />
      <pointLight name="torch-light-1" color={color} intensity={0} distance={16} decay={1.6} />
    </>
  );
}

function Minotaur({ look, onReady }: { look: LabLook; onReady?: () => void }) {
  const { scene } = useGLTF("/models/minotaur.glb");
  const material = useMemo(() => new MeshStandardMaterial({ color: new Color(LOOK[look].marble), roughness: 0.8, metalness: 0, transparent: true }), [look]);
  const invalidate = useThree((s) => s.invalidate);
  useLayoutEffect(() => {
    scene.traverse((o) => {
      if ((o as Mesh).isMesh) (o as Mesh).material = material;
    });
    invalidate();
    return () => material.dispose();
  }, [scene, material, invalidate]);
  const gl = useThree((s) => s.gl);
  const root = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    warm(gl, root, camera);
    invalidate();
    onReady?.();
  }, [gl, root, camera, invalidate, onReady]);
  return (
    <>
      <group name="minotaur" position={[MINOTAUR_AT[0], 0, MINOTAUR_AT[1]]} visible={false}>
        <primitive object={scene} />
        <object3D name="minotaur-lamp" position={[-1.4, 0.35, 0]} />
      </group>
      {/*
        Lit from below, like a statue over a lamp. The light lives outside the
        hidden group so the scene's light count never changes: a change would
        recompile every material the moment he appears.
      */}
      <pointLight name="minotaur-light" color={LOOK[look].torch} intensity={0} distance={9} decay={1.8} />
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
const LAMP = new Vector3();

/**
 * Moves the camera along the script and sets everything that depends on it:
 * the fog and background (the page's ground outside, dark inside), the
 * torch lights, the lantern and the Minotaur.
 */
function Rig({ drive, look, outside }: { drive: RefObject<LabDrive>; look: LabLook; outside: string }) {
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
    }
    // The two torches nearest the camera carry the real lights.
    const near = TORCHES.map(([x, z]) => ({ x, z, d: Math.hypot(x - f.cam.x, z - f.cam.z) })).sort((u, v) => u.d - v.d);
    for (let j = 0; j < 2; j++) {
      const light = scene.getObjectByName(`torch-light-${j}`) as PointLight | undefined;
      if (!light) continue;
      light.position.set(near[j].x, 3.0, near[j].z);
      light.intensity = 26 * MathUtils.clamp(1.4 - near[j].d / 16, 0, 1) * f.inside;
    }
    // A small flicker, only while frames are being drawn anyway.
    const time = state.clock.elapsedTime;
    let i = 0;
    scene.traverse((o) => {
      if (o.name === "torch-glow") {
        (o as Sprite).scale.setScalar(1.05 + 0.06 * Math.sin(time * 9 + i * 1.7) + 0.04 * Math.sin(time * 23 + i));
        i++;
      }
    });

    const g = scene.getObjectByName("minotaur") as Group | undefined;
    if (g) {
      const s = MINOTAUR_H * f.minotaur.scale;
      g.scale.setScalar(s);
      // The scan's plinth (its lowest quarter) stays below the floor.
      g.position.y = -0.24 * s;
      // He faces down the corridor (-x), then turns his head towards the camera.
      g.rotation.y = -Math.PI / 2 + MathUtils.degToRad(MathUtils.lerp(-12, 45, f.minotaur.turn));
      g.visible = f.minotaur.o > 0.01;
      const lamp = scene.getObjectByName("minotaur-lamp");
      const light = scene.getObjectByName("minotaur-light") as PointLight | undefined;
      if (lamp && light) {
        g.updateMatrixWorld();
        light.position.copy(lamp.getWorldPosition(LAMP));
        light.intensity = g.visible ? 26 : 0;
      }
      g.traverse((o) => {
        const m = (o as Mesh).material as MeshStandardMaterial | undefined;
        if (m && (o as Mesh).isMesh) {
          m.opacity = f.minotaur.o;
          m.depthWrite = f.minotaur.o > 0.98;
        }
      });
    }
  });

  return (
    <>
      <pointLight name="lantern" color={look === "day" ? "#fff4e6" : LOOK[look].torch} intensity={0} distance={10} decay={1.5} />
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
  onMinotaur,
}: {
  drive: RefObject<LabDrive>;
  look: LabLook;
  /** The page's neutral ground colour, seen around the facade. */
  outside: string;
  /** Phones: the lighter scene. */
  light?: boolean;
  className?: string;
  kickRef?: RefObject<(() => void) | null>;
  onReady?: () => void;
  onMinotaur?: () => void;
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
      <Rig drive={drive} look={look} outside={outside} />
      <Suspense fallback={null}>
        <Walls look={look} />
        <Torches look={look} />
        {light ? null : <NicheSet look={look} />}
        <Ready onReady={onReady} />
      </Suspense>
      <Suspense fallback={null}>
        <Minotaur look={look} onReady={onMinotaur} />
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
