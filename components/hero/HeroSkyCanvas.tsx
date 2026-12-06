"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { ShaderGradient, ShaderGradientCanvas } from "@shadergradient/react";
import { ShaderChunk } from "three";

// ShaderGradient 2.4 still #includes a chunk that later three releases removed. Nothing
// in it runs without an environment map, which "3d" light never sets, so an
// empty chunk compiles to the same program.
const chunks = ShaderChunk as unknown as Record<string, string>;
chunks.cube_uv_reflection_fragment ??= "";

/**
 * The hero sky (BRIEF-v2 5): a slow ShaderGradient in marble, aegean and cobalt
 * with film grain; cobalt and abyss at night. Only HeroSky imports this, and only
 * after the visitor's first intent, so Three never touches the first paint.
 *
 * lightType "3d" keeps the gradient self-contained: the "env" light would fetch
 * HDR files from a third-party host.
 */
const DAY = { color1: "#a9cdf3", color2: "#f6f5f1", color3: "#8aa0f2", brightness: 1.2 };
const NIGHT = { color1: "#1e3fe6", color2: "#0f1c78", color3: "#2a4cf0", brightness: 1.1 };

/**
 * Calls onReady once a few frames have drawn, so the canvas can fade in over the
 * CSS sky. Then watches the frame time: if the first 90 frames average slower
 * than 25 fps, the device cannot afford the sky and onSlow hands back to CSS.
 */
function Watch({ onReady, onSlow }: { onReady: () => void; onSlow: () => void }) {
  const frames = useRef(0);
  const total = useRef(0);
  useFrame((_, delta) => {
    frames.current += 1;
    if (frames.current === 3) onReady();
    if (frames.current > 3 && frames.current <= 93) {
      total.current += Math.min(delta, 0.5);
      if (frames.current === 93 && total.current / 90 > 1 / 25) onSlow();
    }
  });
  return null;
}

export default function HeroSkyCanvas({ night, dpr, onReady, onSlow }: { night: boolean; dpr: number; onReady: () => void; onSlow: () => void }) {
  const c = night ? NIGHT : DAY;
  return (
    <ShaderGradientCanvas
      style={{ position: "absolute", inset: 0 }}
      pixelDensity={dpr}
      fov={45}
      pointerEvents="none"
      lazyLoad={false}
      powerPreference="low-power"
    >
      <ShaderGradient
        control="props"
        type="waterPlane"
        animate="on"
        uSpeed={0.08}
        uStrength={1.2}
        uDensity={1.1}
        uFrequency={0}
        uAmplitude={0}
        positionX={0}
        positionY={0}
        positionZ={0}
        rotationX={50}
        rotationY={0}
        rotationZ={-60}
        cAzimuthAngle={180}
        cPolarAngle={80}
        cDistance={2.8}
        cameraZoom={9}
        color1={c.color1}
        color2={c.color2}
        color3={c.color3}
        lightType="3d"
        brightness={c.brightness}
        grain="on"
        grainBlending={0.25}
        reflection={0.1}
      />
      <Watch onReady={onReady} onSlow={onSlow} />
    </ShaderGradientCanvas>
  );
}
