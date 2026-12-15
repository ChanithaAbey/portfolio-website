"use client";

import { useEffect, useRef } from "react";
import { MOBILE_QUERY } from "@/lib/motion";

/**
 * The phones' project cards (ProjectsList.tsx) rise into place once each, as
 * they come on screen: 12 px and a fade (sections.css, "Projects on phones").
 * An IntersectionObserver, no ScrollTrigger. Cards already on screen when it
 * starts are shown at once. Nothing at all under reduced motion, or anywhere
 * but a phone.
 */
export function ProjectsRise() {
  const anchor = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const list = anchor.current?.closest<HTMLElement>(".plist");
    if (!list) return;
    if (!window.matchMedia(MOBILE_QUERY).matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cards = [...list.querySelectorAll<HTMLElement>(".plist-card")];
    const h = window.innerHeight;
    for (const card of cards) {
      const r = card.getBoundingClientRect();
      if (r.top < h && r.bottom > 0) card.setAttribute("data-in", "");
    }
    list.setAttribute("data-rise", "");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.setAttribute("data-in", "");
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    for (const card of cards) if (!card.hasAttribute("data-in")) io.observe(card);
    return () => {
      io.disconnect();
      list.removeAttribute("data-rise");
    };
  }, []);
  return <span ref={anchor} hidden />;
}
