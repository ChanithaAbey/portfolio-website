"use client";

import { useEffect, useRef } from "react";
import { hasFinePointer, prefersReducedMotion } from "@/lib/motion";

const POOL = "{}()[];:=<>+-*/&|!?_.,#%";

/**
 * ASCII Apollo, made of real code. On hover, characters near the cursor
 * briefly re-scramble. aria-hidden: the figure carries a text alternative.
 */
export function AsciiBust({ art }: { art: string }) {
  const ref = useRef<HTMLPreElement>(null);
  const lines = art.replace(/\s+$/, "").split("\n");

  useEffect(() => {
    const pre = ref.current;
    if (!pre || !hasFinePointer() || prefersReducedMotion()) return;
    const rows = Array.from(pre.querySelectorAll<HTMLSpanElement>("[data-row]"));
    const original = rows.map((r) => r.textContent ?? "");
    const timers = new Map<number, number>();
    let last = 0;
    const move = (e: PointerEvent) => {
      const now = performance.now();
      if (now - last < 40) return;
      last = now;
      const rect = pre.getBoundingClientRect();
      const lineH = rect.height / rows.length;
      const cols = Math.max(...original.map((l) => l.length));
      const charW = rect.width / cols;
      const row = Math.floor((e.clientY - rect.top) / lineH);
      const col = Math.floor((e.clientX - rect.left) / charW);
      for (let r = row - 2; r <= row + 2; r++) {
        if (r < 0 || r >= rows.length) continue;
        const src = original[r];
        const chars = (rows[r].textContent ?? src).split("");
        for (let c = col - 4; c <= col + 4; c++) {
          if (c < 0 || c >= src.length || src[c] === " " || src[c] === "\n") continue;
          if (Math.random() < 0.55) chars[c] = POOL[(Math.random() * POOL.length) | 0];
        }
        rows[r].textContent = chars.join("");
        window.clearTimeout(timers.get(r));
        timers.set(
          r,
          window.setTimeout(() => {
            rows[r].textContent = original[r];
          }, 260),
        );
      }
    };
    pre.addEventListener("pointermove", move);
    return () => {
      pre.removeEventListener("pointermove", move);
      timers.forEach((t) => window.clearTimeout(t));
      rows.forEach((r, i) => (r.textContent = original[i]));
    };
  }, []);

  return (
    <pre ref={ref} className="ascii" aria-hidden="true">
      {lines.map((l, i) => (
        <span key={i} data-row>
          {l}
          {"\n"}
        </span>
      ))}
    </pre>
  );
}
