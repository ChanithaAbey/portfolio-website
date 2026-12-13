"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { Art } from "@/components/effects/Art";
import { SceneBoundary } from "@/components/three/SceneBoundary";
import type { Drive, Look, Pose } from "@/components/three/StatueModel";
import { getTheme } from "@/lib/theme";

const StatueModel = dynamic(() => import("@/components/three/StatueModel"), { ssr: false });

/**
 * Athena's pose through the About scene (BRIEF-v2.1 section 6): about 30 degrees
 * of turn over the section, plus a few degrees after the pointer. The flat
 * fallback (athena-scan, scripts/render-3d-posters.mjs) is rendered at `from`.
 */
export const ATHENA_POSE: Pose = { from: -16, to: 14, follow: 4 };
const MODEL = "/models/athena.glb";
/** Give up on the model, and keep the flat statue, if it takes longer than this. */
const SLOW_MS = 9000;

/**
 * Athena as a 3D scan over her flat render. The flat image is the content: it
 * shows first, and stays on phones, under reduced motion, without WebGL, and
 * if the model is slow. The canvas mounts when the scene is within a screen of
 * the viewport and is removed again when it is far away, so it never overlaps
 * another WebGL scene (the one-canvas rule).
 */
export function AthenaStage() {
  const box = useRef<HTMLDivElement>(null);
  const drive = useRef<Drive>({ progress: 0, px: 0, py: 0 });
  const kick = useRef<(() => void) | null>(null);
  const [allowed, setAllowed] = useState(false);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const [slow, setSlow] = useState(false);
  const [look, setLook] = useState<Look>("day");

  useEffect(() => {
    const fine = window.matchMedia("(min-width: 900px) and (hover: hover) and (pointer: fine)");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const check = () => setAllowed(fine.matches && !calm.matches);
    check();
    fine.addEventListener("change", check);
    calm.addEventListener("change", check);
    const theme = () => setLook(getTheme() === "night" ? "night" : "day");
    theme();
    window.addEventListener("themechange", theme);
    return () => {
      fine.removeEventListener("change", check);
      calm.removeEventListener("change", check);
      window.removeEventListener("themechange", theme);
    };
  }, []);

  useEffect(() => {
    if (!allowed || !box.current) return;
    const el = box.current;
    const scene = el.closest("section") ?? el;
    // About sits just under the hero. On arrival the scene's module is loaded
    // and the model fetched and parsed, each in idle time, so none of that
    // lands in the dive. The canvas waits until the scene is within a screen,
    // as before: a WebGL context created while the hero is at rest changed how
    // Chrome drew the hero's coast engraving. It mounts in an idle moment, and
    // goes when the scene is more than three screens away. There is no
    // separate WebGL test (a throwaway context cost 80 ms mid-dive): a canvas
    // that cannot start falls back to the flat statue (SceneBoundary).
    let idle = 0;
    let fetched: Promise<boolean> | null = null;
    const whenIdle = (f: () => void) =>
      window.requestIdleCallback ? window.requestIdleCallback(f, { timeout: 1500 }) : window.setTimeout(f, 200);
    const cancelIdle = (id: number) => (window.cancelIdleCallback ? window.cancelIdleCallback(id) : window.clearTimeout(id));
    const fetchModel = () =>
      (fetched ??= new Promise<boolean>((done) =>
        whenIdle(() => {
          void import("@/components/three/StatueModel")
            .then((m) => whenIdle(() => {
              m.preloadStatue(MODEL);
              done(true);
            }))
            .catch(() => done(false));
        }),
      ));
    const prefetchIo = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) void fetchModel();
    }, { rootMargin: "200% 0px" });
    let nearby = false;
    const nearIo = new IntersectionObserver(([e]) => {
      cancelIdle(idle);
      nearby = e.isIntersecting;
      if (!nearby) return;
      void fetchModel().then((ok) => {
        if (!nearby) return;
        if (!ok) {
          setSlow(true);
          return;
        }
        cancelIdle(idle);
        idle = whenIdle(() => nearby && setNear(true));
      });
    }, { rootMargin: "100% 0px" });
    const farIo = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) {
          cancelIdle(idle);
          setNear(false);
          setReady(false);
        }
      },
      { rootMargin: "300% 0px" },
    );
    prefetchIo.observe(el);
    nearIo.observe(el);
    farIo.observe(el);

    let inView = false;
    const onScroll = () => {
      if (!inView) return;
      const r = scene.getBoundingClientRect();
      const p = (window.innerHeight - r.top) / (r.height + window.innerHeight);
      drive.current.progress = Math.min(1, Math.max(0, p));
      kick.current?.();
    };
    // A pointer move only wakes the scene while it is on screen.
    const viewIo = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      if (inView) onScroll();
    });
    viewIo.observe(el);
    const onMove = (e: PointerEvent) => {
      drive.current.px = (e.clientX / window.innerWidth) * 2 - 1;
      drive.current.py = (e.clientY / window.innerHeight) * 2 - 1;
      if (inView) kick.current?.();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelIdle(idle);
      prefetchIo.disconnect();
      nearIo.disconnect();
      farIo.disconnect();
      viewIo.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
    };
  }, [allowed]);

  // A slow model never replaces the flat statue.
  useEffect(() => {
    if (!near || ready || slow) return;
    const t = window.setTimeout(() => setSlow(true), SLOW_MS);
    return () => window.clearTimeout(t);
  }, [near, ready, slow]);

  const onReady = useCallback(() => setReady(true), []);
  // A model that fails to load is treated as a slow one: the flat statue stays.
  const onFail = useCallback(() => setSlow(true), []);
  const live = allowed && near && !slow;

  return (
    <div ref={box} className="statue-stage" data-3d={live && ready ? "on" : undefined}>
      <Art id="athena-scan" className="statue-stage-flat" />
      {live ? (
        <SceneBoundary onError={onFail}>
          <StatueModel url={MODEL} look={look} drive={drive} pose={ATHENA_POSE} kickRef={kick} onReady={onReady} className="statue-stage-canvas" />
        </SceneBoundary>
      ) : null}
    </div>
  );
}
