"use client";

import type { ReactNode } from "react";
import { getCalApi } from "@calcom/embed-react";
import { useSound } from "@/components/sound/SoundProvider";
import { contact, profile } from "@/content/profile";
import { getTheme } from "@/lib/theme";

const NS = "popup";
type CalFn = (action: string, payload?: unknown) => void;

let api: Promise<CalFn> | null = null;

/**
 * Mirrors "the booking popup is open" onto <html> as data-cal-open, so the
 * cursor CSS can give the system cursor back while it shows. This replaces a
 * `html:has(cal-modal-box:not([state=closed]))` selector: with a :not() inside
 * :has(), Chrome could not tell which changes mattered and restyled the whole
 * page on every inline style write, which made scroll animation stutter.
 * Only the popup's own `state` attribute is watched.
 */
function watchCalModal() {
  const root = document.documentElement;
  const watched = new WeakSet<Element>();
  const sync = () => {
    const open = [...document.querySelectorAll("cal-modal-box")].some((b) => b.getAttribute("state") !== "closed");
    root.toggleAttribute("data-cal-open", open);
  };
  const states = new MutationObserver(sync);
  const adopt = () => {
    document.querySelectorAll("cal-modal-box").forEach((box) => {
      if (watched.has(box)) return;
      watched.add(box);
      states.observe(box, { attributes: true, attributeFilter: ["state"] });
    });
    sync();
  };
  // The embed appends its popup to <body>; watch only body's own children.
  new MutationObserver(adopt).observe(document.body, { childList: true });
  adopt();
}

/** Loads cal.com's embed script once, on first intent, and styles its popup. */
function loadCal(): Promise<CalFn> {
  api ??= getCalApi({ namespace: NS }).then((c) => {
    watchCalModal();
    const cal = c as unknown as CalFn;
    cal("ui", {
      hideEventTypeDetails: false,
      layout: "month_view",
      cssVarsPerTheme: {
        light: { "cal-brand": "#3752BE", "cal-brand-text": "#FFFFFF" },
        dark: { "cal-brand": "#8C9EE6", "cal-brand-text": "#0B0C10" },
      },
    });
    return cal;
  });
  return api;
}

/**
 * "Book a Call": opens the cal.com 30-minute booking popup in place (month
 * view), never a scroll to Contact. The script starts loading on hover or focus,
 * so the popup is usually ready by the click. Without JS, or if the script
 * fails, the link opens cal.com itself.
 */
export function BookCallButton({
  children = "Book a Call",
  variant = "primary",
  className = "",
  testId,
}: {
  children?: ReactNode;
  /** "plain": no button styling, for a link set in its own row (Contact, the footer). */
  variant?: "primary" | "ghost" | "plain";
  className?: string;
  testId?: string;
}) {
  const { play } = useSound();
  const warm = () => void loadCal().catch(() => {});
  return (
    <a
      href={profile.links.cal}
      target="_blank"
      rel="noopener"
      className={variant === "plain" ? className : `btn btn-${variant} ${className}`}
      data-cursor="Book"
      data-testid={testId}
      onMouseEnter={() => {
        play("hover", variant === "primary" ? 5 : 6);
        warm();
      }}
      onFocus={warm}
      onClick={(e) => {
        play("click");
        // Modifier clicks keep their usual meaning (a new tab or window).
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        loadCal()
          .then((cal) => cal("modal", { calLink: contact.calLink, config: { layout: "month_view", theme: getTheme() === "night" ? "dark" : "light" } }))
          .catch(() => window.open(profile.links.cal, "_blank", "noopener"));
      }}
    >
      {children}
    </a>
  );
}
