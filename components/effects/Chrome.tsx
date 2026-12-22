"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { warmNearbyPictures } from "@/lib/warm";

const SectionRail = dynamic(() => import("./SectionRail").then((m) => m.SectionRail));

/** After the page: the chat's coin is not part of it, and nothing waits for it. */
const Oracle = dynamic(() => import("@/components/oracle/Oracle").then((m) => m.Oracle), { ssr: false });

const GREETING = `
      .
     /|\\
  --- * ---
     \\|/
      '
Hello, engineer. The source is at github.com/ChanithaAbey. Say hi: chanitha.abey22@gmail.com`;

let greeted = false;

type ImagesReady = { ready: (scopes: Element[], o?: { timeout?: number }) => Promise<void> };

/**
 * Marks lazy artwork as near the viewport (one screen ahead) so its CSS image
 * loads. The engraved bands are wide and heavy (up to 1 MB on a phone), so
 * they start four screens ahead and are decoded as soon as they arrive, to be
 * in place when they scroll in.
 */
function useLazyArt(pathname: string) {
  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>("[data-lazy]:not(.is-near)")];
    if (!els.length) return;
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-near"));
      return;
    }
    const watch = (margin: string, decode: boolean) =>
      new IntersectionObserver(
        (entries, io) => {
          for (const e of entries) {
            if (!e.isIntersecting) continue;
            e.target.classList.add("is-near");
            io.unobserve(e.target);
            if (decode) void (window as Window & { __images?: ImagesReady }).__images?.ready([e.target], { timeout: 8000 });
          }
        },
        { rootMargin: margin },
      );
    const near = watch("100% 0px", false);
    const far = watch("400% 0px", true);
    els.forEach((el) => (el.closest(".panorama") ? far : near).observe(el));
    return () => {
      near.disconnect();
      far.disconnect();
    };
  }, [pathname]);
}

/** Turns the moving grain on once the page has loaded and the main thread is idle. */
function useGrain() {
  useEffect(() => {
    const on = () => {
      const idle = window.requestIdleCallback ?? ((f: () => void) => setTimeout(f, 200));
      idle(() => document.documentElement.setAttribute("data-grain", ""));
    };
    if (document.readyState === "complete") on();
    else {
      window.addEventListener("load", on, { once: true });
      return () => window.removeEventListener("load", on);
    }
  }, []);
}

/**
 * Low Power Mode, and devices that cannot keep up: Safari caps animation
 * frames at 30 a second in Low Power Mode. When frames keep arriving that
 * slowly, data-lite pauses the ambient motion nobody scrolls through (the
 * grain's flicker, the contour drift, the drifting clouds and embers), so the
 * frame budget goes to what the visitor is doing. Checked again whenever the
 * tab comes back, since the mode can change while the page is open.
 */
function useLowPower() {
  useEffect(() => {
    let raf = 0;
    let timer = 0;
    const measure = () => {
      cancelAnimationFrame(raf);
      if (document.visibilityState !== "visible") return;
      const gaps: number[] = [];
      let last = 0;
      const step = (now: number) => {
        // Gaps longer than a quarter second are pauses (a busy task, a hidden tab), not the frame rate.
        if (last && now - last < 250) gaps.push(now - last);
        last = now;
        if (gaps.length < 40) {
          raf = requestAnimationFrame(step);
          return;
        }
        gaps.sort((a, b) => a - b);
        const median = gaps[gaps.length >> 1];
        document.documentElement.toggleAttribute("data-lite", median > 26);
      };
      raf = requestAnimationFrame(step);
    };
    const start = () => {
      timer = window.setTimeout(measure, 1500);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    document.addEventListener("visibilitychange", measure);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      window.removeEventListener("load", start);
      document.removeEventListener("visibilitychange", measure);
    };
  }, []);
}

/**
 * Each blue ground repeats the page's fixed contour field (GroundContours).
 * A copy is drawn only while its section is near the screen (globals.css),
 * and set to the same point of the drift as the page's own field when it
 * comes back, so the lines still run on across the boundary.
 */
function useGroundContours(pathname: string) {
  useEffect(() => {
    const grounds = [...document.querySelectorAll<HTMLElement>(".ground-contours")];
    if (!grounds.length || !("IntersectionObserver" in window)) {
      grounds.forEach((g) => g.classList.add("is-near"));
      return;
    }
    const main = document.querySelector<HTMLElement>(".contours > .contours-field");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const g = e.target as HTMLElement;
          g.classList.toggle("is-near", e.isIntersecting);
          if (!e.isIntersecting) continue;
          const field = g.querySelector<HTMLElement>(".contours-field");
          const lead = main?.getAnimations?.()[0];
          const copy = field?.getAnimations?.()[0];
          if (lead && copy && lead.currentTime != null) copy.currentTime = lead.currentTime;
        }
      },
      { rootMargin: "50% 0px" },
    );
    grounds.forEach((g) => io.observe(g));
    return () => {
      io.disconnect();
      grounds.forEach((g) => g.classList.remove("is-near"));
    };
  }, [pathname]);
}

/** Route-aware global chrome. /cv gets no grain, no cursor, no sound prompt and no Oracle. */
export function Chrome() {
  const pathname = usePathname();
  const isCv = pathname === "/cv";
  useLazyArt(pathname);
  useGrain();
  useLowPower();
  useGroundContours(pathname);
  useEffect(() => {
    if (pathname === "/") return warmNearbyPictures();
  }, [pathname]);

  useEffect(() => {
    if (greeted) return;
    greeted = true;
    console.log(GREETING);
  }, []);

  if (isCv) return null;
  return (
    <>
      <div className="grain" aria-hidden="true" />
      <SectionRail />
      <Oracle />
    </>
  );
}
