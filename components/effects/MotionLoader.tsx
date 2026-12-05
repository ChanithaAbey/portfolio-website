"use client";

import { useEffect } from "react";

/** The first sign of a visitor: any of these starts the motion layer. */
const INTENT = ["pointermove", "pointerdown", "touchstart", "wheel", "scroll", "keydown"] as const;

/**
 * Loads the GSAP motion layer on the visitor's first intent rather than at
 * hydration, so its set-up never competes with the first paint or the first tap.
 * Content never waits for it: everything renders and works without it, and the
 * first-screen entrance (wordmark blur-in, hero border) is CSS.
 *
 * With reduced motion the layer is never downloaded: the page is marked
 * data-motion="reduced" at once and stays a static document.
 */
export function MotionLoader() {
  useEffect(() => {
    const root = document.documentElement;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let cleanup: (() => void) | undefined;
    let cancelled = false;
    let started = false;

    const detach = () => INTENT.forEach((t) => window.removeEventListener(t, start));
    function start() {
      if (started || mq.matches) return;
      started = true;
      detach();
      import("./MotionRoot").then((m) => {
        if (!cancelled) cleanup = m.startMotion();
      });
    }
    // Before the layer has started, follow the setting here; afterwards MotionRoot does.
    const onPreference = () => {
      if (started) return;
      if (mq.matches) root.dataset.motion = "reduced";
      else delete root.dataset.motion;
    };

    onPreference();
    mq.addEventListener("change", onPreference);
    INTENT.forEach((t) => window.addEventListener(t, start, { passive: true }));
    // Arrived part-way down the page (a #hash or restored scroll): start now.
    if (window.scrollY > 0) start();

    return () => {
      cancelled = true;
      detach();
      mq.removeEventListener("change", onPreference);
      cleanup?.();
    };
  }, []);
  return null;
}
