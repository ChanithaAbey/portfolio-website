"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import type { LabDrive, LabLook } from "@/components/three/LabyrinthScene";
import { SCRIPT, frameAt, holdProgress, liveScript, othersProgress, scriptFor, setLiveScript, type Frame } from "@/lib/labyrinth";
import { MOBILE_QUERY } from "@/lib/motion";
import { SceneBoundary } from "@/components/three/SceneBoundary";
import { getTheme } from "@/lib/theme";
import { screenH, screenHSmall } from "@/lib/viewport";

const LabyrinthScene = dynamic(() => import("@/components/three/LabyrinthScene"), { ssr: false });

/** Checked once, the first time the scene comes near. */
let glOk: boolean | null = null;

function webgl() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

const fmt = (n: number) => n.toFixed(3);
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ramp = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
const ease = (t: number) => t * t * (3 - 2 * t);

/**
 * The way out on a phone (sections.css, .lab-light): over the light stage the
 * doorway's glow fades in from the opening and grows with the scroll until
 * its solid core covers the stage (a 40vmax glow at scale 8 does, in any
 * orientation; drawn small and scaled up, its layer is a few MB, not tens).
 * The scene ends there, all light, and the page scrolls on into Experience.
 * Full: nothing of the 3D scene shows, so it is not drawn.
 */
function flash(frame: Frame) {
  const glow = ease(ramp(frame.light, 0.3, 0.62));
  const grow = ease(ramp(frame.light, 0.35, 0.88));
  return { glow, scale: 0.875 + 7.125 * grow, full: frame.light >= 0.9 };
}

/**
 * How quickly the scene catches up with the scroll position (seconds). A
 * little weight makes a wheel step glide instead of jump.
 */
const LAG = 0.11;

/**
 * Writes a frame of the script to the HTML layers, touching only what changed.
 * Each value is set on the element that uses it, never on the section, and
 * the moving ones are registered as non-inheriting (globals.css): a custom
 * property that changes on an element otherwise restyles everything inside
 * it, on every frame (that is what made the other projects lag).
 */
function makePainter(root: HTMLElement, stage: HTMLElement, others: HTMLElement | null, grid: HTMLElement | null, phone: () => boolean) {
  const doors = root.querySelectorAll<HTMLElement>(".lab-door, .door-hint");
  const projects = root.querySelectorAll<HTMLElement>(".lab-project");
  const light = stage.querySelector<HTMLElement>(".lab-light");
  const set = (el: HTMLElement | null, prop: string, value: number) => {
    const cssValue = fmt(value);
    if (el && el.style.getPropertyValue(prop) !== cssValue) el.style.setProperty(prop, cssValue);
  };
  const style = (el: HTMLElement | null, prop: "opacity" | "transform", value: string) => {
    if (el && el.style[prop] !== value) el.style[prop] = value;
  };

  return function paint(frame: Frame, last: { current: number }) {
    doors.forEach((door) => set(door, "--lab-doors", frame.doors));
    set(stage, "--lab-light", frame.light);
    set(stage, "--lab-exit", frame.exit);
    root.toggleAttribute("data-leaving", frame.exit > 0);
    root.toggleAttribute("data-out", frame.exit >= 0.999);
    // Phones: the doorway's light grows with the scroll until it fills the
    // stage. Only opacity and transform change, so the compositor does it.
    if (light && phone()) {
      const f = flash(frame);
      style(light, "opacity", fmt(f.glow));
      style(light, "transform", `scale(${fmt(f.scale)})`);
    }

    set(others, "--lab-o", frame.others.o);
    set(others, "--lab-x", frame.others.x);
    set(others, "--lab-s", frame.others.s);
    // Where the grid is taller than the screen, it rolls up while it holds.
    const [r0, r1] = liveScript().others.roll;
    set(grid, "--lab-roll", clamp((frame.others.t - r0) / (r1 - r0)));

    projects.forEach((project, i) => {
      const panel = frame.panels[i];
      if (!panel) return;
      set(project, "--lab-o", panel.o);
      set(project, "--lab-x", panel.x);
      set(project, "--lab-s", panel.s);
    });
    if (frame.current !== last.current) {
      last.current = frame.current;
      projects.forEach((project, i) => project.toggleAttribute("data-on", i === frame.current));
    }
    root.toggleAttribute("data-others", frame.others.o > 0.5 && frame.others.in > 0.5);
  };
}

/**
 * Runs the labyrinth scene (BRIEF-v2 section 8). When the CSS has pinned the
 * stage (JS, motion allowed, and a capable device: see the head script in
 * lib/theme.ts), scroll progress through the pin drives the HTML layers
 * (doors, project panels, other projects, the daylight hand-over) and the 3D
 * scene from one script, lib/labyrinth.ts. The canvas mounts when the scene
 * is within five and a half screens of the viewport and is removed when it is far away
 * (the one-canvas rule). Without WebGL the section falls back to the 2D list.
 *
 * Not on phones (MOBILE_QUERY, lib/motion.ts): there the section is a list of
 * cards (ProjectsList.tsx) and none of this runs, so the scene, three.js and
 * the maze's textures are never fetched. The phone branches below are left
 * from before and no longer run.
 */
export function LabyrinthStage() {
  const anchor = useRef<HTMLDivElement>(null);
  const drive = useRef<LabDrive>({ p: 0 });
  const kick = useRef<(() => void) | null>(null);
  const [pinned, setPinned] = useState(false);
  const [near, setNear] = useState(false);
  const [look, setLook] = useState<LabLook>("day");
  const [exit, setExit] = useState("#3752be");
  const [light, setLight] = useState(false);
  const [mobile, setMobile] = useState(false);
  // Read on the first render, so anywhere but a phone the scene below starts
  // exactly when it always did; it only affects effects, never the markup.
  const [phoneOnly, setPhoneOnly] = useState(() => typeof window !== "undefined" && window.matchMedia(MOBILE_QUERY).matches);
  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY);
    const on = () => setPhoneOnly(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    if (phoneOnly) return;
    const stage = anchor.current?.closest<HTMLElement>(".lab-stage");
    const section = stage?.closest<HTMLElement>(".lab");
    const pin = section?.querySelector<HTMLElement>(".lab-pin");
    if (!stage || !section || !pin) return;
    const exitEl = section.querySelector<HTMLElement>(".lab-exit");
    const others = section.querySelector<HTMLElement>(".lab-others");
    const grid = others?.querySelector<HTMLElement>(".lab-others-list") ?? null;
    // Phones (MOBILE_QUERY): the maze's way out in light and the longer
    // other-projects stage. Anywhere else the scene runs as it always has.
    const phoneMq = window.matchMedia(MOBILE_QUERY);
    const onMobile = () => setMobile(phoneMq.matches);
    onMobile();
    phoneMq.addEventListener("change", onMobile);
    const paint = makePainter(section, stage, others, grid, () => phoneMq.matches);

    const theme = () => {
      const l: LabLook = getTheme() === "night" ? "night" : "day";
      setLook(l);
      if (exitEl) setExit(getComputedStyle(exitEl).backgroundColor || "#3752be");
    };
    theme();
    window.addEventListener("themechange", theme);
    const phone = window.matchMedia("(max-width: 899px), (pointer: coarse)");
    const onPhone = () => setLight(phone.matches);
    onPhone();
    phone.addEventListener("change", onPhone);

    // How far the other projects must roll on screens too short for the whole
    // grid. On a phone that is up to two and a half screens, and the script is
    // lengthened to match (scriptFor): the grid rolls as far as the page
    // scrolls, then holds before it clears. Otherwise it rolled a long grid
    // past in little more than half a screen of scroll and was gone the moment
    // its last cards arrived. The pin grows by the difference (--lab-extra).
    const measure = () => {
      if (!others || !grid) return;
      // The grid's offsetParent is the pinned others layer, which fills the
      // screen; on a phone, only its top (the small viewport) is sure to be
      // clear of the bars.
      const room = (phoneMq.matches ? Math.min(others.clientHeight, screenHSmall()) : others.clientHeight) - grid.offsetTop - 24;
      const shift = Math.max(0, Math.ceil(grid.offsetHeight - room));
      grid.style.setProperty("--others-shift", `${shift}px`);
      const unit = screenHSmall() / 100;
      const pinnedNow = getComputedStyle(stage).position === "sticky";
      // Phones always take their own script: it has no hand-over (scriptFor).
      const script = pinnedNow && phoneMq.matches ? scriptFor(shift > 0 && unit > 0 ? shift / unit : 0) : SCRIPT;
      if (script === liveScript()) return;
      setLiveScript(script);
      section.style.setProperty("--lab-extra", String(script.total - SCRIPT.total));
      window.dispatchEvent(new Event("lab:script"));
      if (running) syncFrame(target());
    };

    let raf = 0;
    let running = false;
    let shown = -1;
    let then = 0;
    let inView = false;
    let nearby = false;
    const last = { current: -2 };
    const check = () => {
      const isPinned = getComputedStyle(stage).position === "sticky";
      setPinned(isPinned);
      return isPinned;
    };
    // Measured against the stage, not the window: the stage is as tall as the
    // screen with a phone's browser bars hidden, the window changes with them.
    const target = () => {
      const r = pin.getBoundingClientRect();
      const span = r.height - stage.offsetHeight;
      return span > 0 ? clamp(-r.top / span) : 0;
    };

    const syncFrame = (progress: number) => {
      shown = progress;
      drive.current.p = progress;
      const frame = frameAt(progress, liveScript());
      paint(frame, last);
      // Behind a phone's screen of light there is nothing to draw.
      if (!(phoneMq.matches && flash(frame).full)) kick.current?.();
    };

    const tick = (now: number) => {
      raf = 0;
      if (!running) return;
      const goal = target();
      const dt = then ? Math.min(0.1, (now - then) / 1000) : 1;
      then = now;
      let p = drive.current.p;
      p += (goal - p) * (1 - Math.exp(-dt / LAG));
      if (Math.abs(goal - p) < 0.00005) p = goal;
      // Phones: once the pin is over, the stage scrolls away with the page,
      // and it must go all light, as the fade below it begins: no glide.
      if (goal >= 1 && phoneMq.matches) p = goal;
      if (p !== shown || last.current === -2) syncFrame(p);
      if (p !== goal) raf = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (running && !raf) raf = requestAnimationFrame(tick);
    };
    const start = () => {
      if (running || !check()) return;
      running = true;
      // Arriving from far away (a jump, a reload mid-scene): no glide.
      drive.current.p = target();
      then = 0;
      measure();
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    // Run the frame loop only while the section is on screen.
    const onScreen = new IntersectionObserver(
      ([e]) => {
        inView = e.isIntersecting;
        if (inView) start();
        else {
          // Phones, left by a flick: the glide may still be short of where
          // the page is (the light still up, say), so settle on that before
          // stopping; nothing would correct it once stopped.
          if (running && phoneMq.matches) syncFrame(target());
          stop();
        }
      },
      { rootMargin: "20% 0px" },
    );
    onScreen.observe(section);
    // Compile ahead of arrival, keeping the opening and distant sections free of WebGL work.
    // The scene's module, textures and canvas textures are prepared first, in
    // idle time (prepareLabyrinth), so mounting it is cheap; the mount itself
    // waits for an idle moment too. Done in one go, the set-up was a long task
    // of several hundred milliseconds in the middle of the Achievements scroll.
    // When the page last scrolled: long tasks below wait for a pause in it.
    let scrolled = 0;
    const onScrolled = () => {
      scrolled = performance.now();
    };
    window.addEventListener("scroll", onScrolled, { passive: true });
    let preparing = false;
    const mount = () => {
      if (!check()) return;
      if (document.documentElement.dataset.lab === "2d") return;
      section.setAttribute("data-near", "");
      if (glOk === null) glOk = webgl();
      if (glOk) {
        if (preparing) return;
        preparing = true;
        void import("@/components/three/LabyrinthScene")
          .then((m) => m.prepareLabyrinth())
          .catch(() => {})
          .then(() => {
            preparing = false;
            if (!nearby) return;
            // Mounting the canvas is one React task of a tenth of a second or
            // so: done in a pause in the scrolling where there is one, and
            // five screens ahead at the latest, still in time for the doors.
            const go = () => {
              if (!nearby) return;
              const ahead = section.getBoundingClientRect().top / screenH();
              if (performance.now() - scrolled < 300 && ahead > 5) {
                window.setTimeout(go, 250);
                return;
              }
              setNear(true);
            };
            if (window.requestIdleCallback) window.requestIdleCallback(go, { timeout: 600 });
            else window.setTimeout(go, 50);
          });
      } else {
        document.documentElement.setAttribute("data-lab", "2d");
        window.dispatchEvent(new Event("resize"));
      }
    };
    // Mounted five and a half screens ahead (building and compiling it takes about a
    // second and a quarter), clear of About's Athena canvas (gone three
    // screens past About; Achievements is nine), so the scene is ready before
    // the doors open, even on a quick scroll through Achievements.
    const nearIo = new IntersectionObserver(([e]) => {
      nearby = e.isIntersecting;
      if (nearby) mount();
    }, { rootMargin: "550% 0px" });
    const farIo = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) return;
        setNear(false);
        section.removeAttribute("data-near");
      },
      { rootMargin: "800% 0px" },
    );
    // The scene's code and textures (no WebGL) are fetched and prepared in
    // idle time a few seconds after load, wherever the visitor is, but in a
    // pause in the scrolling: evaluating the code is one long task, and on a
    // phone an idle callback can fire mid-scroll, in the middle of the dive.
    // Phones (MOBILE_QUERY) wait longer: the long task (up to half a second
    // there) must not meet a first swipe, so they start a second after load
    // but only once the hero is behind the visitor, no finger is on the
    // screen and the page has been still for a moment. The mount below (five
    // and a half screens ahead) still prepares it on a fast run to the maze.
    let early = 0;
    let touching = 0;
    const onTouch = (e: TouchEvent) => {
      touching = e.touches.length;
    };
    const touchy = phoneMq.matches;
    if (touchy) {
      window.addEventListener("touchstart", onTouch, { passive: true });
      window.addEventListener("touchend", onTouch, { passive: true });
      window.addEventListener("touchcancel", onTouch, { passive: true });
    }
    const hero = document.querySelector<HTMLElement>("[data-hero]");
    const prepareEarly = () => {
      const phoneNow = phoneMq.matches;
      early = window.setTimeout(() => {
        const go = () => {
          const wait = phoneNow
            ? (hero && hero.getBoundingClientRect().bottom >= 0) || touching || performance.now() - scrolled < 800
            : performance.now() - scrolled < 500;
          if (wait) {
            early = window.setTimeout(go, 500);
            return;
          }
          if (!check() || document.documentElement.dataset.lab === "2d") return;
          void import("@/components/three/LabyrinthScene").then((m) => m.prepareLabyrinth()).catch(() => {});
        };
        if (window.requestIdleCallback) window.requestIdleCallback(go, { timeout: 2000 });
        else go();
      }, phoneNow ? 1000 : 3000);
    };
    if (document.readyState === "complete") prepareEarly();
    else window.addEventListener("load", prepareEarly, { once: true });
    // Phones: measured early, while the scene is far off, so the page below
    // it is laid out at its final length (the longer other-projects stage)
    // before anyone gets there; again once the type and images have settled,
    // and when the pre-loader lifts.
    const measureEarly = () => {
      if (phoneMq.matches) measure();
    };
    measureEarly();
    document.fonts?.ready.then(measureEarly);
    window.addEventListener("load", measureEarly, { once: true });
    window.addEventListener("loader:done", measureEarly);
    nearIo.observe(section);
    farIo.observe(section);
    window.addEventListener("scroll", wake, { passive: true });

    // A covered section jump must reveal the final frame immediately.
    const onLand = () => {
      if (check()) syncFrame(target());
    };
    window.addEventListener("site:land", onLand);

    // Re-check the mode if the viewport or the motion preference changes.
    const onResize = () => {
      measure();
      if (!check()) {
        stop();
        section.removeAttribute("data-3d");
      } else {
        if (nearby) mount();
        if (inView && !running) start();
        else wake();
      }
    };
    window.addEventListener("resize", onResize);

    // Keyboard: tabbing into something that is not on screen scrolls the scene to it.
    const onFocus = (e: FocusEvent) => {
      if (!running) return;
      const el = e.target as Element;
      const project = el.closest?.<HTMLElement>(".lab-project");
      let p = -1;
      if (project) {
        const k = Number(project.dataset.project);
        if (k !== last.current) p = holdProgress(k, liveScript());
      } else if (el.closest?.(".lab-others") && !section.hasAttribute("data-others")) {
        p = othersProgress(liveScript());
      }
      if (p < 0) return;
      const r = pin.getBoundingClientRect();
      const top = window.scrollY + r.top + (r.height - stage.offsetHeight) * p;
      window.scrollTo({ top, behavior: "instant" as ScrollBehavior });
      // Show it at once rather than gliding there.
      syncFrame(p);
    };
    section.addEventListener("focusin", onFocus);

    return () => {
      window.clearTimeout(early);
      window.removeEventListener("load", prepareEarly);
      window.removeEventListener("load", measureEarly);
      window.removeEventListener("loader:done", measureEarly);
      phoneMq.removeEventListener("change", onMobile);
      if (touchy) {
        window.removeEventListener("touchstart", onTouch);
        window.removeEventListener("touchend", onTouch);
        window.removeEventListener("touchcancel", onTouch);
      }
      window.removeEventListener("scroll", onScrolled);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("site:land", onLand);
      stop();
      onScreen.disconnect();
      nearIo.disconnect();
      farIo.disconnect();
      window.removeEventListener("themechange", theme);
      window.removeEventListener("resize", onResize);
      phone.removeEventListener("change", onPhone);
      section.removeEventListener("focusin", onFocus);
    };
  }, [phoneOnly]);

  const section = () => anchor.current?.closest<HTMLElement>(".lab");
  const onReady = useCallback(() => section()?.setAttribute("data-3d", ""), []);
  // A scene that fails to load falls back to the flat labyrinth, as without WebGL.
  const onFail = useCallback(() => {
    setNear(false);
    document.documentElement.setAttribute("data-lab", "2d");
    window.dispatchEvent(new Event("resize"));
  }, []);
  useEffect(() => {
    if (!near) section()?.removeAttribute("data-3d");
  }, [near]);

  const live = pinned && near && !phoneOnly;
  return (
    <div ref={anchor} className="lab-canvas-wrap" aria-hidden="true">
      {live ? (
        <SceneBoundary onError={onFail}>
          <LabyrinthScene drive={drive} look={look} exit={exit} light={light} bloom={!mobile} kickRef={kick} onReady={onReady} className="lab-canvas" />
        </SceneBoundary>
      ) : null}
      {/* Phones: the doorway's light at the way out, on the stage (sections.css, .lab-light). */}
      <div className="lab-light" />
    </div>
  );
}
