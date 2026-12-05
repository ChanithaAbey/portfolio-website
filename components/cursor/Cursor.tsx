"use client";

import { useEffect, useRef, useState } from "react";
import { hasFinePointer, prefersReducedMotion } from "@/lib/motion";

/**
 * 10 px cobalt ring with light lerp (0.18). Grows to 56 px with a mono label over
 * elements carrying data-cursor. Hidden over text inputs and the cal.com iframe.
 * Purely decorative: aria-hidden, pointer-events none. The system cursor stays.
 */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [label, setLabel] = useState<string | null>(null);
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- media queries are client-only
    setEnabled(hasFinePointer() && !prefersReducedMotion());
  }, []);

  useEffect(() => {
    if (!enabled) return;
    let x = -100,
      y = -100,
      tx = -100,
      ty = -100,
      raf = 0;
    const loop = () => {
      x += (tx - x) * 0.18;
      y += (ty - y) * 0.18;
      if (ref.current) ref.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    const onMove = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      const t = e.target as HTMLElement | null;
      const overInput = !!t?.closest("input, textarea, select, [contenteditable], iframe, .cal-embed");
      setHidden(overInput);
      const host = t?.closest<HTMLElement>("[data-cursor]");
      setLabel(host?.dataset.cursor ?? null);
    };
    const onLeave = () => setHidden(true);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div ref={ref} className={`cursor ${label ? "is-label" : ""} ${hidden ? "is-hidden" : ""}`} aria-hidden="true">
      <span className="cursor-ring">{label ? <span className="cursor-label">{label}</span> : null}</span>
    </div>
  );
}
