"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { SoundPrompt } from "@/components/sound/SoundPrompt";
import { warmNearbyPictures } from "@/lib/warm";

const SectionRail = dynamic(() => import("./SectionRail").then((m) => m.SectionRail));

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

/** Route-aware global chrome. /cv gets no grain, no cursor and no sound prompt. */
export function Chrome() {
  const pathname = usePathname();
  const isCv = pathname === "/cv";
  useLazyArt(pathname);
  useGrain();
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
      <SoundPrompt />
      <SectionRail />
    </>
  );
}
