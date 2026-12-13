"use client";

import { Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { ContactShadows, type ShadowGate } from "./ContactShadows";
import { Color, MathUtils, MeshStandardMaterial, type Group, type Mesh } from "three";

export type Look = "day" | "night" | "blue";

/**
 * Plain marble (BRIEF-v2.1 section 6): greyscale on paper, pale blue-white on
 * black or blue grounds, matching the photo cutouts' Night grade. No texture.
 */
const MARBLE: Record<Look, { color: string; rim: string; shadow: string; shadowOpacity: number }> = {
  day: { color: "#dedcd6", rim: "#ffffff", shadow: "#0b0c10", shadowOpacity: 0.42 },
  night: { color: "#c9d6ff", rim: "#e4eaff", shadow: "#000000", shadowOpacity: 0.6 },
  blue: { color: "#dce4ff", rim: "#ffffff", shadow: "#0d1330", shadowOpacity: 0.5 },
};

/** What the page feeds the scene each frame, without re-rendering React. */
export type Drive = {
  /** Scroll progress through the scene, 0 to 1. */
  progress: number;
  /** Pointer, -1 to 1 on each axis. */
  px: number;
  py: number;
};

export type Pose = {
  /** Yaw at progress 0 and 1, in degrees (the brief asks for 25 to 35 degrees in all). */
  from: number;
  to: number;
  /** Extra yaw and pitch from the pointer, in degrees. */
  follow: number;
};

const FOV = 16;

/** The statue and its shadow's meeting point: shadow shaders ready, statue shown. */
function makeGate(): [ShadowGate, Promise<void>] {
  const box: { resolve?: () => void } = {};
  const warmed = new Promise<void>((resolve) => {
    box.resolve = resolve;
  });
  return [{ shown: false, warmed: () => box.resolve?.() }, warmed];
}

/** Fetch and parse a model ahead of its canvas, so the parse is its own task. */
export function preloadStatue(url: string) {
  useGLTF.preload(url);
}

function Statue({
  url,
  look,
  drive,
  pose,
  gate,
  warmed,
}: {
  url: string;
  look: Look;
  drive: RefObject<Drive>;
  pose: Pose;
  gate: ShadowGate;
  /** Resolves once the contact shadow's shaders have compiled. */
  warmed: Promise<void>;
}) {
  const { scene } = useGLTF(url);
  const group = useRef<Group>(null);
  const placed = useRef(false);
  const invalidate = useThree((s) => s.invalidate);
  const gl = useThree((s) => s.gl);
  const camera = useThree((s) => s.camera);
  const root = useThree((s) => s.scene);
  const material = useMemo(() => new MeshStandardMaterial({ color: new Color(MARBLE[look].color), roughness: 0.78, metalness: 0 }), [look]);
  // The quantised mesh keeps its scale and offset on its node, so render the
  // whole scene with the marble material swapped in.
  useLayoutEffect(() => {
    scene.traverse((o) => {
      if ((o as Mesh).isMesh) (o as Mesh).material = material;
    });
    invalidate();
    return () => material.dispose();
  }, [scene, material, invalidate]);

  // Compile the shaders off the main thread (KHR_parallel_shader_compile)
  // before the statue is first drawn, its own and the contact shadow's. Drawn
  // straight away, the first frame compiled them synchronously: a long task in
  // the middle of the hero scroll. Only the first appearance waits; a theme
  // change swaps the material in place as before, so the statue never blinks.
  const shownOnce = useRef(false);
  useLayoutEffect(() => {
    const g = group.current;
    if (!g || shownOnce.current) return;
    let live = true;
    g.visible = false;
    // The lights live in the root scene: compile against it, so the program
    // matches the one the first real frame will ask for.
    void Promise.all([gl.compileAsync(g, camera, root).catch(() => {}), warmed]).then(() => {
      if (!live) return;
      shownOnce.current = true;
      g.visible = true;
      // The shadow bakes in the same frame, with the statue in its first pose.
      gate.shown = true;
      invalidate();
    });
    return () => {
      live = false;
    };
  }, [gl, camera, root, invalidate, gate, warmed]);

  // Ease towards the target pose; keep asking for frames until it settles.
  useFrame((_, dt) => {
    const g = group.current;
    const d = drive.current;
    if (!g || !d || !shownOnce.current) return;
    const yaw = MathUtils.degToRad(MathUtils.lerp(pose.from, pose.to, d.progress) + d.px * pose.follow);
    const pitch = MathUtils.degToRad(d.py * pose.follow * 0.35);
    // The first frame matches the flat render (the pose at `from`, facing
    // straight on), so the cross-fade does not jump; then she eases into place.
    if (!placed.current) {
      g.rotation.set(0, MathUtils.degToRad(pose.from), 0);
      placed.current = true;
      invalidate();
      return;
    }
    const k = 1 - Math.exp(-dt * 4);
    g.rotation.y += (yaw - g.rotation.y) * k;
    g.rotation.x += (pitch - g.rotation.x) * k;
    if (Math.abs(yaw - g.rotation.y) > 1e-4 || Math.abs(pitch - g.rotation.x) > 1e-4) invalidate();
  });

  return (
    <group ref={group}>
      <primitive object={scene} />
    </group>
  );
}

function Lights({ look }: { look: Look }) {
  const m = MARBLE[look];
  return (
    <>
      <hemisphereLight args={["#ffffff", "#5d606b", 0.42]} />
      {/* Soft key from the upper left, a faint rim from behind on the right. */}
      <directionalLight position={[-2.2, 3.2, 2.6]} intensity={2.9} />
      <directionalLight position={[2.4, 1.6, -2.6]} intensity={1.1} color={m.rim} />
      <directionalLight position={[1.5, 0.4, 2.5]} intensity={0.25} />
    </>
  );
}

/** Frames the unit-height statue (base at y = 0) with a little air around it. */
function Framing({ margin }: { margin: number }) {
  const { camera, size } = useThree();
  useEffect(() => {
    const h = 1 + margin * 2;
    const dist = h / 2 / Math.tan(MathUtils.degToRad(FOV / 2));
    camera.position.set(0, 0.5, dist);
    camera.lookAt(0, 0.5, 0);
    camera.updateProjectionMatrix();
  }, [camera, size, margin]);
  return null;
}

/**
 * One statue scan, lit like the photo cutouts: a key light from the upper left,
 * a rim light, and a contact shadow baked once. Renders on demand only: a frame
 * is drawn when the scroll or pointer moves it, never in an idle loop.
 */
export default function StatueModel({
  url,
  look,
  drive,
  pose,
  margin = 0.02,
  onReady,
  className,
  kickRef,
}: {
  url: string;
  look: Look;
  drive: RefObject<Drive>;
  pose: Pose;
  margin?: number;
  onReady?: () => void;
  className?: string;
  /** The page calls this to request a frame after it updates `drive`. */
  kickRef?: RefObject<(() => void) | null>;
}) {
  const m = MARBLE[look];
  // The statue appears, and its contact shadow is baked, once both have their
  // shaders compiled; readiness is reported after that frame is drawn.
  const [shown, setShown] = useState(false);
  const onBaked = useCallback(() => setShown(true), []);
  const [gate, warmed] = useMemo(() => makeGate(), []);
  useEffect(() => {
    if (!shown) return;
    const id = requestAnimationFrame(() => requestAnimationFrame(() => onReady?.()));
    return () => cancelAnimationFrame(id);
  }, [shown, onReady]);
  return (
    <Canvas
      className={className}
      frameloop="demand"
      resize={{ scroll: false, debounce: { scroll: 0, resize: 100 } }}
      dpr={[1, 2]}
      gl={{ alpha: true, antialias: true, preserveDrawingBuffer: false }}
      camera={{ fov: FOV, near: 0.1, far: 20 }}
      onCreated={(s) => {
        if (kickRef) kickRef.current = () => s.invalidate();
      }}
      aria-hidden="true"
    >
      <Framing margin={margin} />
      <Lights look={look} />
      <Suspense fallback={null}>
        <Statue url={url} look={look} drive={drive} pose={pose} gate={gate} warmed={warmed} />
        <ContactShadows position={[0, 0.001, 0]} scale={0.9} far={0.35} blur={2.6} resolution={256} opacity={m.shadowOpacity} color={m.shadow} gate={gate} onBaked={onBaked} />
      </Suspense>
    </Canvas>
  );
}
