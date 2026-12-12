"use client";

import { createContext, useCallback, useContext, useLayoutEffect, useRef, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSound } from "@/components/sound/SoundProvider";
import { prefersReducedMotion } from "@/lib/motion";
import { focusSection, jumpToSection, nextPaint, sectionFromHash, sectionScrollTop } from "@/lib/section-scroll";

type Context = { navigate: (href: string) => void };
const TransitionContext = createContext<Context | null>(null);
export const useTransition = () => useContext(TransitionContext);

const CELL = 24;
const STEPS = 36;
const HALF = 410;

/** Paint only the squares that change on this frame, at layout pixel resolution. */
function pixelWipe(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const width = canvas.width = window.innerWidth;
  const height = canvas.height = window.innerHeight;
  const cols = Math.ceil(width / CELL);
  const rows = Math.ceil(height / CELL);
  const cells: Array<Array<[number, number]>> = Array.from({ length: STEPS }, () => []);
  const ink = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#3752be";

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const jitter = ((((x * 73856093) ^ (y * 19349663)) >>> 0) % 100) / 100;
      const diagonal = (x + y) / (cols + rows);
      const bucket = Math.floor((diagonal * .8 + jitter * .2) * STEPS);
      cells[bucket].push([x * CELL, y * CELL]);
    }
  }

  let cursor = 0;
  const run = (reveal: boolean) => new Promise<void>((resolve) => {
    if (!reveal) canvas.hidden = false;
    const start = performance.now();
    const paint = (now: number) => {
      const progress = Math.min(STEPS, Math.floor((now - start) * STEPS / HALF));
      ctx.fillStyle = ink;
      while (cursor < progress) {
        for (const [x, y] of cells[cursor]) {
          if (reveal) ctx.clearRect(x, y, CELL, CELL);
          else ctx.fillRect(x, y, CELL, CELL);
        }
        cursor++;
      }
      if (progress < STEPS) requestAnimationFrame(paint);
      else {
        cursor = 0;
        if (reveal) canvas.hidden = true;
        resolve();
      }
    };
    requestAnimationFrame(paint);
  });
  return run;
}

export function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { play } = useSound();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fadeRef = useRef<HTMLDivElement>(null);
  const pending = useRef<null | (() => void)>(null);
  const busy = useRef(false);

  useLayoutEffect(() => {
    pending.current?.();
  }, [pathname]);

  const navigate = useCallback(async (href: string) => {
    if (busy.current) return;
    const url = new URL(href, location.href);
    const samePage = url.pathname === location.pathname && url.search === location.search;
    const target = samePage ? sectionFromHash(url.hash) : null;
    const alreadyThere = target ? Math.abs(sectionScrollTop(target) - window.scrollY) <= 1 : window.scrollY <= 1;

    if (samePage && url.hash === location.hash && alreadyThere) return;
    if (samePage && !target && url.hash) {
      location.hash = url.hash;
      return;
    }

    busy.current = true;
    play("transition");
    const wipe = !prefersReducedMotion() && canvasRef.current ? pixelWipe(canvasRef.current) : null;
    const fade = fadeRef.current;
    const preventScroll = (event: Event) => event.preventDefault();
    window.addEventListener("wheel", preventScroll, { passive: false });
    window.addEventListener("touchmove", preventScroll, { passive: false });

    try {
      if (wipe) await wipe(false);
      else if (fade) {
        fade.hidden = false;
        await fade.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 100, fill: "forwards" }).finished;
      }

      if (samePage) {
        if (url.href !== location.href) history.pushState(null, "", url);
      } else {
        const committed = await new Promise<boolean>((resolve) => {
          const timer = window.setTimeout(() => {
            pending.current = null;
            resolve(false);
          }, 2500);
          pending.current = () => {
            pending.current = null;
            clearTimeout(timer);
            resolve(true);
          };
          router.push(href, { scroll: false });
        });
        // Let a slow server navigation finish through the browser's normal entry point.
        if (!committed) {
          location.assign(href);
          return;
        }
      }

      const destination = (url.hash || url.pathname === "/") ? sectionFromHash(url.hash) : null;
      jumpToSection(destination);
      await nextPaint();
      await nextPaint();
      if (destination && Math.abs(window.scrollY - sectionScrollTop(destination)) > 1) jumpToSection(destination);
      focusSection(destination ?? document.getElementById("main"));
      window.dispatchEvent(new CustomEvent("site:land", { detail: destination?.id ?? null }));

      if (wipe) await wipe(true);
      else if (fade) await fade.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 100, fill: "forwards" }).finished;
    } finally {
      if (canvasRef.current) canvasRef.current.hidden = true;
      if (fade) {
        fade.hidden = true;
        fade.getAnimations().forEach((animation) => animation.cancel());
      }
      window.removeEventListener("wheel", preventScroll);
      window.removeEventListener("touchmove", preventScroll);
      busy.current = false;
    }
  }, [play, router]);

  return (
    <TransitionContext.Provider value={{ navigate }}>
      {children}
      <canvas ref={canvasRef} className="transition-canvas" aria-hidden="true" hidden />
      <div ref={fadeRef} className="transition-fade" aria-hidden="true" hidden />
    </TransitionContext.Provider>
  );
}
