"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { SoundPrompt } from "@/components/sound/SoundPrompt";

const Cursor = dynamic(() => import("@/components/cursor/Cursor").then((m) => m.Cursor));

const GREETING = `
      .
     /|\\
  --- * ---
     \\|/
      '
Hello, engineer. The source is at github.com/ChanithaAbey. Say hi: chanitha.abey22@gmail.com`;

let greeted = false;

/** Marks lazy artwork as near the viewport (one screen ahead) so its CSS image loads. */
function useLazyArt(pathname: string) {
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>("[data-lazy]:not(.is-near)");
    if (!els.length) return;
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-near"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-near");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "100% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);
}

/** Route-aware global chrome. /cv gets no grain, no cursor and no sound prompt. */
export function Chrome() {
  const pathname = usePathname();
  const isCv = pathname === "/cv";
  useLazyArt(pathname);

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
      <Cursor />
    </>
  );
}
