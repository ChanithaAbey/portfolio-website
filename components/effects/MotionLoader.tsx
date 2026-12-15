"use client";

import { useEffect } from "react";
import { bootMotion, haltMotion } from "@/lib/boot-motion";
import { isMobile } from "@/lib/motion";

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

    // Not while the pre-loader is up or leaving (its exit must have the main
    // thread to itself), or while it still holds sections back (the scroll
    // scenes would measure a page that is not all there).
    const ready = () => !root.hasAttribute("data-loading") && !root.hasAttribute("data-hold");
    const detach = () => INTENT.forEach((t) => window.removeEventListener(t, start));
    // A first visit: the hero's own entrance (hero.css) starts as the paper
    // dissolves and plays on after it has gone. The dive takes the text's
    // opacity as it is set up, so it is set up once that entrance has
    // played; a scroll, key or touch before then finishes it first. A mouse
    // passing over lets it play.
    let entering = false;
    const entrance = () =>
      [...document.querySelectorAll(".hero-name [data-letter], .hero-line, .hero-ctas")].flatMap((el) =>
        el.getAnimations().filter((a) => a.playState === "running" && a.effect?.getComputedTiming().iterations !== Infinity),
      );
    function start(e?: unknown) {
      if (started || mq.matches || !ready()) return;
      if (entering) {
        if ((e as Event | undefined)?.type === "pointermove") return;
        entrance().forEach((a) => a.finish());
      }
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
    // On a first visit the pre-loader is up. The layer is set up once it has
    // gone and the held sections are back, in idle time: not behind the
    // paper, where its long first task held up the hero's own loading, not
    // in the exit, and not on the first scroll.
    if (root.hasAttribute("data-loading")) {
      const mo = new MutationObserver(() => {
        if (!ready()) return;
        mo.disconnect();
        const playing = entrance();
        entering = playing.length > 0;
        void Promise.all(playing.map((a) => a.finished.catch(() => {}))).then(() => {
          entering = false;
          afterOpening();
        });
      });
      mo.observe(root, { attributes: true, attributeFilter: ["data-loading", "data-hold"] });
      unwatch = () => mo.disconnect();
    } else if (window.scrollY > 0) start();
    else {
      // A repeat visit at the top (no portico): set the layer up in idle time
      // once the hero's entrance has played, not on the first scroll, where
      // its set-up was a long task in the first frames of the dive. Phones
      // (MOBILE_QUERY) set it up as the entrance plays (data-settle="out":
      // CSS transforms on the compositor, which a long task does not hold
      // up): waiting for the entrance to finish (up to five seconds) left it
      // to the first swipe of anyone who scrolled sooner.
      const phone = isMobile();
      const waiting = () => (phone ? root.getAttribute("data-settle") === "in" : root.hasAttribute("data-settle"));
      const settled = () => {
        if (!waiting()) return afterOpening();
        const mo = new MutationObserver(() => {
          if (waiting()) return;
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
      cancelIdle?.();
      detach();
      mq.removeEventListener("change", onPreference);
      haltMotion();
    };
  }, []);
  return null;
}
