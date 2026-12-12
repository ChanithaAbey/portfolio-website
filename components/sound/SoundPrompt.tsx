"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useSound } from "./SoundProvider";

/** Small, non-blocking card ~1.5 s after load. Never reappears once answered. */
export function SoundPrompt() {
  const { asked, setEnabled, markAsked } = useSound();
  const [show, setShow] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    if (asked || pathname === "/cv") return;
    let timer: number;
    const schedule = () => { timer = window.setTimeout(() => setShow(true), 1500); };
    if (document.documentElement.hasAttribute("data-loading")) {
      window.addEventListener("loader:done", schedule, { once: true });
    } else schedule();
    return () => {
      clearTimeout(timer);
      window.removeEventListener("loader:done", schedule);
    };
  }, [asked, pathname]);

  if (!show || asked) return null;

  return (
    <div role="region" aria-label="Sound preference" className="sound-prompt" data-testid="sound-prompt">
      <p className="t-label">Sound on?</p>
      <div className="flex gap-2 mt-3">
        <button
          type="button"
          className="btn btn-primary !min-h-[44px] !px-4"
          onClick={() => {
            setEnabled(true);
            setShow(false);
          }}
        >
          On
        </button>
        <button
          type="button"
          className="btn btn-ghost !min-h-[44px] !px-4"
          onClick={() => {
            markAsked();
            setShow(false);
          }}
        >
          No thanks
        </button>
      </div>
    </div>
  );
}
