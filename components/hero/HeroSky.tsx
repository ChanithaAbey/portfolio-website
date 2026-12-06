"use client";

import { useEffect, useRef, useState, type ComponentType } from "react";

type CanvasProps = { night: boolean; dpr: number; onReady: () => void; onSlow: () => void };

const SLOW_KEY = "sky-slow";

/** The first sign of a visitor (as in MotionLoader). */
const INTENT = ["pointermove", "pointerdown", "touchstart", "wheel", "scroll", "keydown"] as const;

/**
 * Holds the animated sky. Server-rendered as an empty layer over the CSS
 * gradient sky (.hero-sky), which is what everyone sees first, and what stays
 * under reduced motion, Save-Data or no WebGL.
 *
 * Budget (BRIEF-v2 11.2): Three is downloaded on the first intent, never during
 * the first paint. The canvas mounts only while the hero is within 200 px of
 * the viewport and is disposed when it leaves, so it never runs at the same
 * time as the labyrinth. Pixel ratio is capped at 1.5 on desktop and 1 on
 * phones: a soft gradient gains nothing from more. Software GL never loads it,
 * and a device that draws it below 25 fps drops it for the rest of the visit.
 */
export function HeroSky() {
  const ref = useRef<HTMLDivElement>(null);
  const [Canvas, setCanvas] = useState<ComponentType<CanvasProps> | null>(null);
  const [near, setNear] = useState(false);
  const [night, setNight] = useState(false);
  const [ready, setReady] = useState(false);
  const [dpr, setDpr] = useState(1);

  useEffect(() => {
    const root = document.documentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (reduced.matches || conn?.saveData || remembered(SLOW_KEY)) return;

    const phone = window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;
    const readTheme = () => setNight(root.dataset.theme === "night");
    const themeObs = new MutationObserver(readTheme);
    themeObs.observe(root, { attributes: true, attributeFilter: ["data-theme"] });

    const hero = ref.current?.closest(".hero") ?? ref.current;
    const io = new IntersectionObserver(
      ([e]) => {
        setNear(e.isIntersecting);
        if (!e.isIntersecting) setReady(false);
      },
      { rootMargin: "200px 0px" },
    );
    if (hero) io.observe(hero);

    let cancelled = false;
    const detach = () => INTENT.forEach((t) => window.removeEventListener(t, load));
    function load() {
      detach();
      if (!hasHardwareGL()) return;
      import("./HeroSkyCanvas").then((m) => {
        if (cancelled) return;
        readTheme();
        setDpr(Math.min(window.devicePixelRatio || 1, phone ? 1 : 1.5));
        setCanvas(() => m.default);
      });
    }
    INTENT.forEach((t) => window.addEventListener(t, load, { passive: true, once: true }));

    // Turning reduced motion on mid-visit drops the canvas and keeps the CSS sky.
    const onReduced = () => {
      if (!reduced.matches) return;
      setCanvas(null);
      setReady(false);
    };
    reduced.addEventListener("change", onReduced);

    return () => {
      cancelled = true;
      detach();
      themeObs.disconnect();
      io.disconnect();
      reduced.removeEventListener("change", onReduced);
    };
  }, []);

  const show = Canvas && near;
  const onSlow = () => {
    try {
      sessionStorage.setItem(SLOW_KEY, "1");
    } catch {}
    setCanvas(null);
    setReady(false);
  };

  return (
    <div ref={ref} className={`hero-shader${show && ready ? " is-ready" : ""}`} aria-hidden="true">
      {show ? <Canvas night={night} dpr={dpr} onReady={() => setReady(true)} onSlow={onSlow} /> : null}
    </div>
  );
}

/**
 * WebGL on a real GPU. Software renderers (SwiftShader, llvmpipe, Microsoft
 * Basic Render) draw a full-screen shader on the main thread and stall the
 * page, so they keep the CSS sky. The probe context is released at once.
 */
function hasHardwareGL() {
  try {
    const gl = document.createElement("canvas").getContext("webgl");
    if (!gl) return false;
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer);
  } catch {
    return false;
  }
}

function remembered(key: string) {
  try {
    return sessionStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}
