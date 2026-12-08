"use client";

import type { ReactNode } from "react";
import { getCalApi } from "@calcom/embed-react";
import { useSound } from "@/components/sound/SoundProvider";
import { contact, profile } from "@/content/profile";
import { getTheme } from "@/lib/theme";

const NS = "popup";
type CalFn = (action: string, payload?: unknown) => void;

let api: Promise<CalFn> | null = null;

/** Loads cal.com's embed script once, on first intent, and styles its popup. */
function loadCal(): Promise<CalFn> {
  api ??= getCalApi({ namespace: NS }).then((c) => {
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
