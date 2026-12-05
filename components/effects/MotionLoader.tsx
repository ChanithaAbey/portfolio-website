"use client";

import { useEffect } from "react";

/** Loads the GSAP motion layer after hydration. Content never waits for it. */
export function MotionLoader() {
  useEffect(() => {
    let cleanup: (() => void) | undefined;
    let cancelled = false;
    import("./MotionRoot").then((m) => {
      if (!cancelled) cleanup = m.startMotion();
    });
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);
  return null;
}
