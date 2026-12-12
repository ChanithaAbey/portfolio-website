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

function sectionFromHash(hash: string): HTMLElement | null {
  if (!hash || hash === "#") return document.getElementById("top");
  if (hash === "#top") return document.getElementById("top");
  return document.getElementById(decodeURIComponent(hash.slice(1)));
}

async function jumpTo(target: HTMLElement) {
  try {
    const { getLenis } = await import("@/components/effects/MotionRoot");
    const lenis = getLenis();
    if (lenis) {
      lenis.scrollTo(target, { immediate: true, userData: { jump: true } });
      return;
    }
  } catch {
    /* motion layer not loaded yet */
  }
  const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 80;
  const y = target.getBoundingClientRect().top + window.scrollY - pad;
  window.scrollTo(0, Math.max(0, y));
}

/**
 * Cobalt pixel wipe: a grid of 24 px squares fills in a staggered diagonal, the
 * route (or in-page section) changes underneath, then the squares clear. Drawn
 * on one canvas so it stays cheap. Reduced motion gets a 200 ms crossfade instead.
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
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#3752BE";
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

  const cover = useCallback(
    async (reduced: boolean) => {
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
    },
    [play, run],
  );

  const reveal = useCallback(
    async (reduced: boolean) => {
      if (reduced) {
        const f = fadeRef.current;
        if (f) {
          f.style.opacity = "0";
          setTimeout(() => (f.style.display = "none"), 100);
        }
      } else {
        await run(true);
      }
    },
    [run],
  );

  const navigate = useCallback(
    async (href: string) => {
      if (busy.current) return;
      const url = new URL(href, location.href);
      const samePage = url.pathname === location.pathname;
      const hashNav = samePage && (url.hash.length > 0 || href === "#top" || href.endsWith("#top"));

      // Same-page section jump: wipe, move under cover, wipe clear. Pathname
      // does not change, so this cannot wait on the route effect used below.
      if (hashNav) {
        const target = sectionFromHash(url.hash || "#top");
        if (!target) return;
        if (url.hash && url.hash === location.hash && Math.abs(target.getBoundingClientRect().top - 80) < 8) {
          return;
        }
        busy.current = true;
        const reduced = prefersReducedMotion();
        try {
          await cover(reduced);
          history.pushState(null, "", url.hash || "#top");
          await jumpTo(target);
          if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
          target.focus({ preventScroll: true });
          await reveal(reduced);
        } finally {
          busy.current = false;
        }
        return;
      }

      busy.current = true;
      const reduced = prefersReducedMotion();
      await cover(reduced);
      pending.current = async () => {
        await reveal(reduced);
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
    [cover, reveal, router],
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
