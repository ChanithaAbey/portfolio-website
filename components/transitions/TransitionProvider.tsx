"use client";

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSound } from "@/components/sound/SoundProvider";
import { prefersReducedMotion } from "@/lib/motion";
import { pixelWipe, registerWipeCanvas } from "@/lib/pixel-wipe";
import { focusSection, jumpToSection, nextPaint, sectionFromHash, sectionScrollTop } from "@/lib/section-scroll";
import { bootMotion } from "@/lib/boot-motion";

type Context = { navigate: (href: string) => void };
const TransitionContext = createContext<Context | null>(null);
export const useTransition = () => useContext(TransitionContext);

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

  // The wipe's canvas, for the theme switch too (lib/theme.ts).
  useEffect(() => {
    registerWipeCanvas(canvasRef.current);
    return () => registerWipeCanvas(null);
  }, []);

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

      if (url.pathname === "/" && url.hash) {
        await document.fonts.ready;
        if (!prefersReducedMotion()) await bootMotion();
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
