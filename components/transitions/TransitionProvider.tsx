"use client";

import { createContext, useCallback, useContext, useEffect, useRef, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSound } from "@/components/sound/SoundProvider";
import { prefersReducedMotion } from "@/lib/motion";

type Ctx = { navigate: (href: string) => void };
const TransitionContext = createContext<Ctx | null>(null);
export const useTransition = () => useContext(TransitionContext);

const CELL = 24;
const HALF = 450; // cover + reveal ≈ 900 ms total

/**
 * Cobalt pixel wipe: a grid of 24 px squares fills in a staggered diagonal, the
 * route changes underneath, then the squares clear on the new page. Drawn on one
 * canvas so it stays cheap. Reduced motion gets a 200 ms crossfade instead.
 */
export function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { play } = useSound();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fadeRef = useRef<HTMLDivElement>(null);
  const pending = useRef<null | (() => void)>(null);
  const busy = useRef(false);

  const draw = useCallback((progress: number, reveal: boolean) => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const w = c.width;
    const h = c.height;
    const dpr = window.devicePixelRatio || 1;
    const cell = CELL * dpr;
    const cols = Math.ceil(w / cell);
    const rows = Math.ceil(h / cell);
    const maxD = cols + rows;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#1E3FE6";
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        // Diagonal threshold with a little deterministic jitter per cell.
        const jitter = (((x * 73856093) ^ (y * 19349663)) >>> 0) % 100 / 100;
        const t = ((x + y) / maxD) * 0.8 + jitter * 0.2;
        const filled = reveal ? t >= progress : t < progress;
        if (filled) ctx.fillRect(x * cell, y * cell, cell + 0.5, cell + 0.5);
      }
    }
  }, []);

  const run = useCallback(
    (reveal: boolean) =>
      new Promise<void>((resolve) => {
        const c = canvasRef.current;
        if (!c) return resolve();
        const dpr = window.devicePixelRatio || 1;
        c.width = Math.ceil(window.innerWidth * dpr);
        c.height = Math.ceil(window.innerHeight * dpr);
        c.style.display = "block";
        const start = performance.now();
        const step = (now: number) => {
          const p = Math.min(1, (now - start) / HALF);
          draw(p, reveal);
          if (p < 1) requestAnimationFrame(step);
          else {
            if (reveal) c.style.display = "none";
            resolve();
          }
        };
        requestAnimationFrame(step);
      }),
    [draw],
  );

  const navigate = useCallback(
    async (href: string) => {
      if (busy.current) return;
      busy.current = true;
      const reduced = prefersReducedMotion();
      play("transition");
      if (reduced) {
        const f = fadeRef.current;
        if (f) {
          f.style.display = "block";
          f.style.opacity = "1";
          await new Promise((r) => setTimeout(r, 100));
        }
      } else {
        await run(false);
      }
      pending.current = async () => {
        if (reduced) {
          const f = fadeRef.current;
          if (f) {
            f.style.opacity = "0";
            setTimeout(() => (f.style.display = "none"), 100);
          }
        } else {
          await run(true);
        }
        busy.current = false;
      };
      router.push(href);
      // Safety net: never leave the overlay up.
      setTimeout(() => {
        if (pending.current) {
          const fn = pending.current;
          pending.current = null;
          fn();
        }
      }, 2500);
    },
    [play, router, run],
  );

  // When the new route has rendered, clear the overlay.
  useEffect(() => {
    if (!pending.current) return;
    const fn = pending.current;
    pending.current = null;
    requestAnimationFrame(() => fn());
  }, [pathname]);

  return (
    <TransitionContext.Provider value={{ navigate }}>
      {children}
      <canvas ref={canvasRef} className="transition-canvas" aria-hidden="true" />
      <div ref={fadeRef} className="transition-fade" aria-hidden="true" />
    </TransitionContext.Provider>
  );
}
