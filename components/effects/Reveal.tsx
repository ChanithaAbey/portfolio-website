"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { hasFinePointer, prefersReducedMotion } from "@/lib/motion";

/**
 * Dither + cursor reveal. A circular mask (radius 140 px, eased) follows the
 * pointer and uncovers the full image under the two-tone layer. Touch: tap
 * toggles full colour. Reduced motion: hover/tap toggle without the moving mask.
 */
export function Reveal({
  children,
  className = "",
  style,
  a11y,
  dataParallax,
  radius = 140,
  lazy = false,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  a11y?: Record<string, unknown>;
  dataParallax?: string;
  radius?: number;
  /** Defer the artwork until it is near the viewport (see LazyArt). */
  lazy?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [full, setFull] = useState(false);
  // The colour layer's image is attached only once the reveal is first used.
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fine = hasFinePointer();
    const reduced = prefersReducedMotion();
    if (!fine) return; // tap handled by onClick
    const arm = () => setArmed(true);
    el.addEventListener("pointerenter", arm, { once: true });
    if (reduced) {
      const on = () => setFull(true);
      const off = () => setFull(false);
      el.addEventListener("pointerenter", on);
      el.addEventListener("pointerleave", off);
      return () => {
        el.removeEventListener("pointerenter", arm);
        el.removeEventListener("pointerenter", on);
        el.removeEventListener("pointerleave", off);
      };
    }
    let tx = 0,
      ty = 0,
      x = 0,
      y = 0,
      raf = 0,
      inside = false;
    const loop = () => {
      x += (tx - x) * 0.2;
      y += (ty - y) * 0.2;
      el.style.setProperty("--mx", `${x}px`);
      el.style.setProperty("--my", `${y}px`);
      if (inside || Math.abs(tx - x) > 0.5) raf = requestAnimationFrame(loop);
    };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      tx = e.clientX - r.left;
      ty = e.clientY - r.top;
      if (!inside) {
        x = tx;
        y = ty;
      }
      inside = true;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(loop);
    };
    const enter = (e: PointerEvent) => {
      move(e);
      el.style.setProperty("--r", `${radius}px`);
    };
    const leave = () => {
      inside = false;
      el.style.setProperty("--r", "0px");
    };
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointerenter", arm);
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [radius]);

  return (
    <span
      ref={ref}
      className={`reveal ${full ? "is-full" : ""} ${armed ? "is-armed" : ""} ${className}`}
      style={style}
      data-parallax={dataParallax}
      data-lazy={lazy ? "" : undefined}
      onClick={() => {
        if (!hasFinePointer()) {
          setArmed(true);
          setFull((f) => !f);
        }
      }}
      {...a11y}
    >
      {children}
    </span>
  );
}
