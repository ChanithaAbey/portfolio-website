"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { ArrowDown } from "@/components/ui/icons";
import { useSound } from "@/components/sound/SoundProvider";

const CalEmbed = dynamic(() => import("./CalEmbed").then((m) => m.CalEmbed), {
  ssr: false,
  loading: () => <CalSkeleton />,
});

export function CalSkeleton() {
  return (
    <div className="cal-skeleton ruled" aria-hidden="true">
      {Array.from({ length: 14 }, (_, i) => (
        <span key={i} />
      ))}
    </div>
  );
}

/**
 * "Book a 30-minute call" expands the cal.com embed inline below the doors.
 * The embed script loads only when the section is within one viewport, or when
 * the button is pressed. A plain cal.com link is always present as a fallback.
 */
export function BookCall({ calLink, fallbackHref }: { calLink: string; fallbackHref: string }) {
  const [open, setOpen] = useState(false);
  const [warm, setWarm] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { play } = useSound();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setWarm(true);
          io.disconnect();
        }
      },
      { rootMargin: "100% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="book mt-10" data-testid="book-call">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <button
          type="button"
          className="btn btn-primary magnetic"
          data-cursor="Book"
          aria-expanded={open}
          aria-controls="cal-panel"
          onClick={() => {
            play("click");
            setOpen(true);
          }}
        >
          Book a 30-minute call
          <ArrowDown />
        </button>
        <a className="link t-small" href={fallbackHref} rel="noopener" target="_blank" data-testid="cal-fallback">
          Or open cal.com/chanitha
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
      <div id="cal-panel" className="cal-panel isolate-from-grain" hidden={!open}>
        {open || warm ? <CalEmbed calLink={calLink} fallbackHref={fallbackHref} visible={open} /> : null}
      </div>
    </div>
  );
}
