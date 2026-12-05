"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion";

const STRIPS = 16;

/**
 * Fluted glass: 16 vertical strips of the same image, each with an offset
 * background-position, a slight horizontal scale and its own highlight. It
 * clears to the plain image as the section scrolls into view. The real <img>
 * underneath carries the alt text and is what shows without JS.
 */
export function FlutedGlass({
  day,
  night,
  alt,
  width,
  height,
}: {
  day: string;
  night: string;
  alt: string;
  width: number;
  height: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [enhanced, setEnhanced] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- enhancement only after hydration
    setEnhanced(true);
    let raf = 0;
    const update = () => {
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 when the top enters the viewport bottom, 1 when it reaches 35% from the top.
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.65)));
      el.style.setProperty("--clear", p.toFixed(3));
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div ref={ref} className={`fluted ${enhanced ? "is-enhanced" : ""}`} style={{ aspectRatio: `${width} / ${height}` }}>
      <Image src={day} alt={alt} fill sizes="(min-width: 900px) 40vw, 100vw" className="theme-day object-cover" />
      <Image src={night} alt="" fill sizes="(min-width: 900px) 40vw, 100vw" className="theme-night object-cover" />
      {enhanced ? (
        <div className="fluted-strips" aria-hidden="true">
          {Array.from({ length: STRIPS }, (_, i) => {
            const offset = (i - STRIPS / 2) * 1.6;
            return (
              <span
                key={i}
                className="fluted-strip"
                style={
                  {
                    "--i": i,
                    "--offset": `${offset}%`,
                    left: `${(i / STRIPS) * 100}%`,
                    width: `${100 / STRIPS}%`,
                    backgroundSize: `${STRIPS * 100}% 100%`,
                    backgroundPositionX: `${(i / (STRIPS - 1)) * 100}%`,
                  } as React.CSSProperties
                }
              />
            );
          })}
        </div>
      ) : null}
      <style>{`.fluted{--fl-day:url("${day}");--fl-night:url("${night}")}`}</style>
    </div>
  );
}
