"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { patrons } from "@/content/patrons";
import { hasFinePointer } from "@/lib/motion";
import { screenH } from "@/lib/viewport";

type Tone = "ink" | "light";

/**
 * What is under a point, topmost first: the same list as elementsFromPoint, but
 * the topmost element alone comes from elementFromPoint, which stops at the
 * first hit and costs a twentieth as much. The full list is only worked out
 * when the caller reads past the first entry.
 */
function* stackAt(x: number, y: number): Generator<Element> {
  const top = document.elementFromPoint(x, y);
  if (!top) return;
  yield top;
  const all = document.elementsFromPoint(x, y);
  for (let i = all[0] === top ? 1 : 0; i < all.length; i++) yield all[i];
}

/** The ground under a point at the right edge: its colour decides the rail's. */
function toneAt(x: number, y: number, skip: Element | null): Tone {
  const night = document.documentElement.dataset.theme === "night";
  for (const el of stackAt(x, y)) {
    if (skip?.contains(el)) continue;
    if (el.closest("[data-paper]")) return "ink";
    const g = el.closest<HTMLElement>("[data-ground]")?.dataset.ground;
    if (g === "blue" || g === "stone") return "light";
    if (g === "neutral") return night ? "light" : "ink";
  }
  return night ? "light" : "ink";
}

/** A computed colour as [r, g, b, a] (0 to 1), from rgb()/rgba() or color(srgb ...). */
function parseColour(c: string): [number, number, number, number] | null {
  const n = c.match(/[\d.]+/g)?.map(Number);
  if (!n || n.length < 3) return null;
  if (c.startsWith("color(")) return [n[0], n[1], n[2], n[3] ?? 1];
  return [n[0] / 255, n[1] / 255, n[2] / 255, n[3] ?? 1];
}

/**
 * The tone of what is actually behind a point: the first solid background
 * colour under it, light or dark by its luminance. Images and the 3D canvas
 * have no colour to read, so past them it falls back to the ground's rule.
 */
function backgroundTone(x: number, y: number, skip: Element[]): Tone {
  for (const el of stackAt(x, y)) {
    if (skip.some((s) => s.contains(el))) continue;
    const cs = getComputedStyle(el);
    // An image or the 3D scene is on top here: what lies under it is hidden,
    // so go by the ground (blue and stone dark, paper light).
    if (el instanceof HTMLCanvasElement || el instanceof HTMLImageElement || el instanceof HTMLVideoElement || cs.backgroundImage !== "none") break;
    const c = parseColour(cs.backgroundColor);
    if (c && c[3] >= 0.5) {
      const lum = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
      return lum > 0.55 ? "ink" : "light";
    }
  }
  return toneAt(x, y, null);
}

const SECTIONS = "main > section[id], footer.colophon";

/**
 * The section at the middle of the screen: its id, or "colophon" for the
 * footer. Taken from what is actually on top there, not from the boxes, as
 * sections overlap: Experience is drawn up under the labyrinth's last screen,
 * and only takes over once the scene has faded (it then lets the pointer, and
 * this test, through).
 */
function sectionAt(x: number, y: number, skip: Element | null): string | null {
  for (const el of stackAt(x, y)) {
    if (skip?.contains(el)) continue;
    const s = el.closest<HTMLElement>(SECTIONS);
    if (s) return s.id || "colophon";
  }
  return null;
}

/**
 * The right edge of the page (pointer devices only): a scrollbar in the
 * site's style in place of the system one, and the patron of the section on
 * screen, set small and quiet, vertically in the corner: ink or white by the
 * colour actually behind it, with a faint halo so it reads over any image.
 *
 * The scrollbar is a hairline track with a thumb sized to the page; drag the
 * thumb, or press the track to jump there. Small ticks mark where each
 * section starts. It takes the colour of the ground under it. The system
 * scrollbar is hidden only while this runs, so without JS the page keeps its
 * own. Keyboard, wheel and touch scrolling are unchanged;
 * the rail is decorative to assistive tech (aria-hidden).
 */
export function SectionRail() {
  const rail = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [ticks, setTicks] = useState<number[]>([]);
  const [railTone, setRailTone] = useState<Tone>("ink");
  const [caption, setCaption] = useState<{ key: string; text: string; on: boolean } | null>(null);
  const [captionTone, setCaptionTone] = useState<Tone>("ink");
  const patron = useRef<HTMLParagraphElement>(null);
  const [dragging, setDragging] = useState(false);
  const geo = useRef({ doc: 1, view: 1, h: 40 });

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- media queries are client-only
    setEnabled(hasFinePointer());
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const root = document.documentElement;
    root.setAttribute("data-rail", "");
    let raf = 0;

    const measure = () => {
      const doc = Math.max(root.scrollHeight, 1);
      const view = screenH();
      const h = Math.max(36, Math.round((view * view) / doc));
      geo.current = { doc, view, h };
      if (thumb.current) thumb.current.style.height = `${h}px`;
      const els = document.querySelectorAll<HTMLElement>(SECTIONS);
      // Where the thumb's top stands when each section reaches the top of the screen.
      const max = Math.max(doc - view, 1);
      setTicks([...els].slice(1).map((el) => Math.round(Math.min(1, (el.getBoundingClientRect().top + window.scrollY) / max) * (view - h))));
      paint();
    };
    // The thumb follows every frame. The hit test (what is under the rail)
    // only runs when the page has moved a short way, so a scroll does not
    // restyle the document on every pixel. It runs as a task straight after
    // the frame has rendered, never inside it: a hit test inside the frame,
    // after the scroll animation has written its styles, forced a whole style
    // and layout pass there and then (about 10 ms a time at 6x throttling).
    // Its result reaches the screen on the same frame as before, as React
    // applies state on the next frame either way.
    let lastBucket = -1;
    let probeTimer = 0;
    const paint = () => {
      raf = 0;
      const { doc, view, h } = geo.current;
      const max = Math.max(doc - view, 1);
      const p = Math.min(1, Math.max(0, window.scrollY / max));
      if (thumb.current) thumb.current.style.transform = `translate3d(0, ${Math.round(p * (view - h))}px, 0)`;
      const bucket = Math.round(window.scrollY / 64);
      if (bucket === lastBucket) return;
      lastBucket = bucket;
      if (!probeTimer) probeTimer = window.setTimeout(probe, 0);
    };
    const probe = () => {
      probeTimer = 0;
      const view = screenH();
      setRailTone(toneAt(window.innerWidth - 6, view / 2, rail.current));
      const at = sectionAt(window.innerWidth / 2, view / 2, rail.current);
      const key = at === "top" && window.scrollY < 8 ? null : at;
      // With no line to show, the last one stays in place and fades out, rather than vanishing.
      setCaption((c) => {
        if (key && patrons[key]) return c?.key === key && c.on ? c : { key, text: patrons[key], on: true };
        return c && c.on ? { ...c, on: false } : c;
      });
      const skip = [rail.current, patron.current, document.querySelector(".figma-cursor")].filter(Boolean) as Element[];
      setCaptionTone(backgroundTone(window.innerWidth - 24, view - 110, skip));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };

    measure();
    const ro = new ResizeObserver(() => measure());
    ro.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    const onTheme = () => {
      lastBucket = -1;
      onScroll();
    };
    window.addEventListener("themechange", onTheme);
    // The labyrinth's hand-over lets Experience through only once its fade has
    // finished, which can be a few frames after the last scroll: look again then.
    const lab = document.querySelector(".lab");
    const handover = new MutationObserver(onTheme);
    if (lab) handover.observe(lab, { attributes: true, attributeFilter: ["data-out"] });
    return () => {
      handover.disconnect();
      cancelAnimationFrame(raf);
      window.clearTimeout(probeTimer);
      ro.disconnect();
      root.removeAttribute("data-rail");
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      window.removeEventListener("themechange", onTheme);
    };
  }, [enabled]);

  // Drag the thumb: the page follows the pointer one for one along the track.
  const onThumbDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    setDragging(true);
    const startY = e.clientY;
    const startScroll = window.scrollY;
    const { doc, view, h } = geo.current;
    const ratio = (doc - view) / Math.max(view - h, 1);
    const move = (ev: PointerEvent) => window.scrollTo(0, startScroll + (ev.clientY - startY) * ratio);
    const up = () => {
      setDragging(false);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
  };
  // Press the track: jump so the thumb centres on the pointer.
  const onTrackDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    const { doc, view, h } = geo.current;
    const p = Math.min(1, Math.max(0, (e.clientY - h / 2) / Math.max(view - h, 1)));
    window.scrollTo(0, p * (doc - view));
  };

  if (!enabled) return null;
  return (
    <>
      <div
        ref={rail}
        className="rail"
        data-tone={railTone}
        data-dragging={dragging ? "" : undefined}
        aria-hidden="true"
        onPointerDown={onTrackDown}
      >
        <div className="rail-track" />
        {ticks.map((t, i) => (
          <span key={i} className="rail-tick" style={{ top: `${t}px` }} />
        ))}
        <div ref={thumb} className="rail-thumb" onPointerDown={onThumbDown} />
      </div>
      <p ref={patron} className="patron" data-tone={captionTone} data-off={caption?.on ? undefined : ""} aria-hidden="true" hidden={!caption}>
        <span key={caption?.key ?? "none"} className="patron-text">
          {caption?.text ?? ""}
        </span>
      </p>
    </>
  );
}
