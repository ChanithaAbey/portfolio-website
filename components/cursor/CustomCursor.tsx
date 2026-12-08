"use client";

import { useEffect, useRef } from "react";

/**
 * The cursor: Chanitha's reference arrow, set in the site's colours (a cobalt
 * arrow, a white outline, and a hard offset shadow like the printed plates).
 *
 * It follows the pointer 1:1, a frame at a time, and leans with vertical
 * movement (at most 18 degrees), easing back upright when the pointer rests.
 * For smoothness it moves only its own element: one transform per frame, no
 * style written to <html> (a custom property there is inherited by every
 * element, so changing it each frame restyled the whole page), and the
 * active flag is set once, not on every move.
 *
 * A real mouse on a fine, hover-capable pointer only; touch, pen, coarse
 * pointers and reduced motion keep the system cursor, which is hidden only
 * while this is active. It hides when the pointer leaves the page or the
 * window loses focus. Decorative: aria-hidden, pointer-events none.
 */
function useArrowCursor(el: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const root = document.documentElement;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

    let frame = 0;
    let active = false;
    let x = -120;
    let y = -120;
    let lastY = -120;
    let tilt = 0;

    const hideCursor = () => {
      if (active) root.removeAttribute("data-cursor-active");
      active = false;
      if (frame) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      }
    };

    const flush = () => {
      frame = 0;
      const target = Math.max(-18, Math.min(18, (y - lastY) * 0.45));
      lastY = y;
      // Lean towards the movement quickly, and ease back upright at rest.
      tilt += (target - tilt) * 0.35;
      if (Math.abs(tilt) < 0.05) tilt = 0;
      const node = el.current;
      if (node) node.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${tilt.toFixed(2)}deg)`;
      // Keep going only while the lean is settling.
      if (tilt !== 0) frame = window.requestAnimationFrame(flush);
    };

    const syncCursor = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || reducedMotion.matches || !finePointer.matches) {
        hideCursor();
        return;
      }
      if (!active) {
        active = true;
        // Arrive where the pointer is, upright, not sliding in from the last spot.
        lastY = event.clientY;
        root.setAttribute("data-cursor-active", "");
      }
      x = event.clientX;
      y = event.clientY;
      if (!frame) frame = window.requestAnimationFrame(flush);
    };

    reducedMotion.addEventListener("change", hideCursor);
    finePointer.addEventListener("change", hideCursor);
    window.addEventListener("pointermove", syncCursor, { passive: true });
    // Browsers fire pointerleave on the document, not on window, when the pointer leaves the page.
    document.addEventListener("pointerleave", hideCursor);
    window.addEventListener("blur", hideCursor);

    return () => {
      reducedMotion.removeEventListener("change", hideCursor);
      finePointer.removeEventListener("change", hideCursor);
      window.removeEventListener("pointermove", syncCursor);
      document.removeEventListener("pointerleave", hideCursor);
      window.removeEventListener("blur", hideCursor);
      hideCursor();
    };
  }, [el]);
}

export default function CustomCursor() {
  const el = useRef<HTMLDivElement>(null);
  useArrowCursor(el);

  return (
    <div ref={el} className="figma-cursor" aria-hidden="true">
      <svg className="cursor-arrow" viewBox="0 0 44 50" role="presentation">
        <path className="cursor-arrow-shape" d="M8 6 36 24 22 29 16 43 8 6Z" />
      </svg>
    </div>
  );
}
