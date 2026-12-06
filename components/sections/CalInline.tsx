"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { CalSkeleton } from "./CalSkeleton";

const CalEmbed = dynamic(() => import("./CalEmbed").then((m) => m.CalEmbed), {
  ssr: false,
  loading: () => <CalSkeleton />,
});

/**
 * The booking calendar, always open on the page (BRIEF-v2 section 10.4): the
 * 30-minute event in month view, with no event-type picker. Until it loads, a
 * ruled skeleton holds its place, and a plain link is always there.
 *
 * cal.com's embed is heavy (a script and an iframe that takes a few seconds
 * to boot), so it starts loading only once the calendar is on screen and the
 * scrolling has paused: the visitor is looking at it, not scrolling past.
 */
export function CalInline({ calLink, fallbackHref }: { calLink: string; fallbackHref: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [load, setLoad] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let near = false;
    let timer = 0;
    let idle = 0;
    const go = () => {
      const ric = window.requestIdleCallback ?? ((f: () => void) => window.setTimeout(f, 1));
      idle = ric(() => setLoad(true)) as number;
    };
    // Wait for a pause in the scroll (450 ms without a scroll event).
    const settle = () => {
      window.clearTimeout(timer);
      if (near) timer = window.setTimeout(go, 450);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        near = e.isIntersecting;
        settle();
      },
      { rootMargin: "0px" },
    );
    io.observe(el);
    window.addEventListener("scroll", settle, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", settle);
      window.clearTimeout(timer);
      window.cancelIdleCallback?.(idle);
    };
  }, []);

  return (
    <div ref={ref} className="cal" data-testid="book-call">
      <div className="cal-frame isolate-from-grain">{load ? <CalEmbed calLink={calLink} fallbackHref={fallbackHref} /> : <CalSkeleton />}</div>
      <p className="cal-alt t-mono">
        <a className="link" href={fallbackHref} rel="noopener" target="_blank" data-testid="cal-fallback">
          Or book on cal.com/chanitha/30min
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </p>
    </div>
  );
}
