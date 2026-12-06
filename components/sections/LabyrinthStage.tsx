"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import type { LabDrive, LabLook } from "@/components/three/LabyrinthScene";
import { frameAt, holdProgress, type Frame } from "@/lib/labyrinth";
import { getTheme } from "@/lib/theme";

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

/** The page's neutral ground in the current theme, seen around the facade. */
function neutral(look: LabLook) {
  const css = getComputedStyle(document.documentElement);
  return css.getPropertyValue(look === "night" ? "--obsidian" : "--marble").trim() || (look === "night" ? "#0b0c10" : "#efece4");
}

const fmt = (n: number) => n.toFixed(3);

/** Writes a frame of the script to the HTML layers, touching only what changed. */
function paint(root: HTMLElement, f: Frame, last: { current: number }) {
  const q = <T extends HTMLElement>(sel: string) => root.querySelectorAll<T>(sel);
  const set = (el: HTMLElement | null | undefined, prop: string, value: string) => {
    if (el && el.style.getPropertyValue(prop) !== value) el.style.setProperty(prop, value);
  };
  set(root, "--doors", fmt(f.doors));
  set(root, "--title", fmt(f.title));
  set(root, "--flash", fmt(f.flash));
  set(root, "--exit", fmt(f.exit));
  set(root, "--mino-o", fmt(f.minotaur.o));
  set(root, "--mino-s", fmt(f.minotaur.scale));
  q(".lab-project").forEach((el, i) => {
    const s = f.panels[i];
    if (!s) return;
    set(el, "--o", fmt(s.o));
    set(el, "--x", fmt(s.x));
    set(el, "--s", fmt(s.s));
  });
  let ins = 0;
  q(".lab-ins").forEach((el, j) => {
    const s = f.inscriptions[j];
    if (!s) return;
    ins = Math.max(ins, s.o);
    set(el, "--o", fmt(s.o));
    set(el, "--t", fmt(s.t));
  });
  set(root, "--ins", fmt(ins));
  if (f.current !== last.current) {
    last.current = f.current;
    q(".lab-project").forEach((el, i) => el.toggleAttribute("data-on", i === f.current));
  }
}

/**
 * Runs the labyrinth scene (BRIEF-v2 section 8). When the CSS has pinned the
 * stage (JS, motion allowed, and a capable device: see the head script in
 * lib/theme.ts), scroll progress through the pin drives the HTML layers
 * (doors, title, project panels, inscriptions, flash) and the 3D scene from
 * one script, lib/labyrinth.ts. The canvas mounts when the scene is within a
 * screen of the viewport and is removed when it is far away (the one-canvas
 * rule). Without WebGL the section falls back to the 2D list.
 */
export function LabyrinthStage() {
  const anchor = useRef<HTMLDivElement>(null);
  const drive = useRef<LabDrive>({ p: 0 });
  const kick = useRef<(() => void) | null>(null);
  const [pinned, setPinned] = useState(false);
  const [near, setNear] = useState(false);
  const [look, setLook] = useState<LabLook>("day");
  const [outside, setOutside] = useState("#efece4");
  const [light, setLight] = useState(false);

  useEffect(() => {
    const stage = anchor.current?.closest<HTMLElement>(".lab-stage");
    const section = stage?.closest<HTMLElement>(".lab");
    const pin = section?.querySelector<HTMLElement>(".lab-pin");
    if (!stage || !section || !pin) return;

    const theme = () => {
      const l: LabLook = getTheme() === "night" ? "night" : "day";
      setLook(l);
      setOutside(neutral(l));
    };
    theme();
    window.addEventListener("themechange", theme);
    const phone = window.matchMedia("(max-width: 899px), (pointer: coarse)");
    const onPhone = () => setLight(phone.matches);
    onPhone();
    phone.addEventListener("change", onPhone);

    let raf = 0;
    let running = false;
    const last = { current: -2 };
    const check = () => {
      const isPinned = getComputedStyle(stage).position === "sticky";
      setPinned(isPinned);
      return isPinned;
    };

    const tick = () => {
      raf = 0;
      if (!running) return;
      const r = pin.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      const p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
      if (p !== drive.current.p || last.current === -2) {
        drive.current.p = p;
        paint(section, frameAt(p), last);
        kick.current?.();
      }
      raf = requestAnimationFrame(tick);
    };
    const start = () => {
      if (running || !check()) return;
      running = true;
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    // Run the frame loop only while the section is on screen.
    const onScreen = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { rootMargin: "20% 0px" });
    onScreen.observe(section);
    // Near: within one screen (mount the canvas). Far: beyond two and a half (drop it).
    const nearIo = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || !check()) return;
        if (glOk === null) glOk = webgl();
        if (glOk) setNear(true);
        else {
          // No WebGL: hand the section to the 2D layout and let the page re-measure.
          document.documentElement.setAttribute("data-lab", "2d");
          window.dispatchEvent(new Event("resize"));
        }
      },
      { rootMargin: "100% 0px" },
    );
    const farIo = new IntersectionObserver(([e]) => !e.isIntersecting && setNear(false), { rootMargin: "250% 0px" });
    nearIo.observe(section);
    farIo.observe(section);

    // Re-check the mode if the viewport or the motion preference changes.
    const onResize = () => {
      if (!check()) {
        stop();
        section.removeAttribute("data-3d");
      } else if (!running) start();
    };
    window.addEventListener("resize", onResize);

    // Keyboard: tabbing into a panel that is not on screen scrolls to it.
    const onFocus = (e: FocusEvent) => {
      if (!running) return;
      const project = (e.target as Element).closest?.<HTMLElement>(".lab-project");
      const ins = (e.target as Element).closest?.<HTMLElement>(".lab-ins");
      let p = -1;
      if (project) {
        const k = Number(project.dataset.project);
        if (k !== last.current) p = holdProgress(k);
      } else if (ins) {
        const j = Number(ins.dataset.ins);
        // The inscriptions window spans the stage before the Minotaur; see frameAt.
        const f = (q: number) => frameAt(q).inscriptions[j]?.o ?? 0;
        if (f(drive.current.p) < 0.9) {
          for (let q = 0; q <= 1; q += 0.002) if (f(q) > 0.95) {
            p = q;
            break;
          }
        }
      }
      if (p < 0) return;
      const r = pin.getBoundingClientRect();
      const top = window.scrollY + r.top + (r.height - window.innerHeight) * p;
      window.scrollTo({ top, behavior: "instant" as ScrollBehavior });
    };
    section.addEventListener("focusin", onFocus);

    return () => {
      stop();
      onScreen.disconnect();
      nearIo.disconnect();
      farIo.disconnect();
      window.removeEventListener("themechange", theme);
      window.removeEventListener("resize", onResize);
      phone.removeEventListener("change", onPhone);
      section.removeEventListener("focusin", onFocus);
    };
  }, []);

  const section = () => anchor.current?.closest<HTMLElement>(".lab");
  const onReady = useCallback(() => section()?.setAttribute("data-3d", ""), []);
  const onMinotaur = useCallback(() => section()?.setAttribute("data-mino", ""), []);
  useEffect(() => {
    if (near) return;
    section()?.removeAttribute("data-3d");
    section()?.removeAttribute("data-mino");
  }, [near]);

  const live = pinned && near;
  return (
    <div ref={anchor} className="lab-canvas-wrap" aria-hidden="true">
      {live ? (
        <LabyrinthScene
          drive={drive}
          look={look}
          outside={outside}
          light={light}
          kickRef={kick}
          onReady={onReady}
          onMinotaur={onMinotaur}
          className="lab-canvas"
        />
      ) : null}
    </div>
  );
}

