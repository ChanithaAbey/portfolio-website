"use client";

import { useEffect } from "react";
import { bootMotion, haltMotion } from "@/lib/boot-motion";
import { opening, reportLoad } from "@/lib/loader";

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
    let started = false;

    const detach = () => INTENT.forEach((t) => window.removeEventListener(t, start));
    function start() {
      if (started || mq.matches || root.hasAttribute("data-loading")) return;
      started = true;
      detach();
      void bootMotion();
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
    // Let the camera finish before measuring the scroll scenes.
    let cancelIdle: (() => void) | undefined;
    let unwatch = () => {};
    const afterOpening = () => {
      if (window.requestIdleCallback) {
        const id = window.requestIdleCallback(start, { timeout: 800 });
        cancelIdle = () => window.cancelIdleCallback(id);
      } else {
        const id = window.setTimeout(start, 100);
        cancelIdle = () => window.clearTimeout(id);
      }
    };
    // On a first visit the portico is up: set the layer up now, behind it, so
    // its long first task never lands on the visitor's first scroll. The
    // portico waits for it (lib/loader.ts).
    if (opening() && !mq.matches) {
      started = true;
      detach();
      void bootMotion().then(
        () => reportLoad("motion", 1),
        () => reportLoad("motion", 1),
      );
    } else if (root.hasAttribute("data-loading")) window.addEventListener("loader:done", afterOpening, { once: true });
    else if (window.scrollY > 0) start();
    else {
      // A repeat visit at the top (no portico): set the layer up in idle time
      // once the hero's entrance has played, not on the first scroll, where
      // its set-up was a long task in the first frames of the dive.
      const settled = () => {
        if (!root.hasAttribute("data-settle")) return afterOpening();
        const mo = new MutationObserver(() => {
          if (root.hasAttribute("data-settle")) return;
          mo.disconnect();
          afterOpening();
        });
        mo.observe(root, { attributes: true, attributeFilter: ["data-settle"] });
        unwatch = () => mo.disconnect();
      };
      if (document.readyState === "complete") settled();
      else {
        window.addEventListener("load", settled, { once: true });
        unwatch = () => window.removeEventListener("load", settled);
      }
    }

    return () => {
      unwatch();
      window.removeEventListener("loader:done", afterOpening);
      cancelIdle?.();
      detach();
      mq.removeEventListener("change", onPreference);
      haltMotion();
    };
  }, []);
  return null;
}
