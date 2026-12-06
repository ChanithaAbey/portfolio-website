"use client";

import Cal, { getCalApi } from "@calcom/embed-react";
import { useEffect, useState } from "react";
import { getTheme, type Theme } from "@/lib/theme";
import { CalSkeleton } from "./CalSkeleton";

const NS = "chanitha";

/**
 * cal.com inline embed (month view), themed to the brand: cobalt (#3752BE) in
 * Day and the light cobalt (#8C9EE6) in Night via cssVarsPerTheme. Shows
 * ruled skeleton cells while it loads and a plain link if it fails.
 */
export function CalEmbed({ calLink, fallbackHref }: { calLink: string; fallbackHref: string }) {
  const [theme, setTheme] = useState<Theme>(() => getTheme());
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");

  useEffect(() => {
    const on = (e: Event) => setTheme((e as CustomEvent<Theme>).detail);
    window.addEventListener("themechange", on);
    return () => window.removeEventListener("themechange", on);
  }, []);

  useEffect(() => {
    let alive = true;
    const timeout = window.setTimeout(() => alive && setState((s) => (s === "loading" ? "failed" : s)), 15000);
    getCalApi({ namespace: NS })
      .then((cal) => {
        if (!alive) return;
        cal("ui", {
          theme: theme === "night" ? "dark" : "light",
          hideEventTypeDetails: false,
          layout: "month_view",
          cssVarsPerTheme: {
            light: { "cal-brand": "#3752BE", "cal-brand-text": "#F6F5F1" },
            dark: { "cal-brand": "#8C9EE6", "cal-brand-text": "#0B0C10" },
          },
        });
        cal("on", { action: "linkReady", callback: () => alive && setState("ready") });
        cal("on", { action: "linkFailed", callback: () => alive && setState("failed") });
      })
      .catch(() => alive && setState("failed"));
    return () => {
      alive = false;
      window.clearTimeout(timeout);
    };
  }, [theme]);

  if (state === "failed") {
    return (
      <p className="cal-failed t-body">
        The booking calendar did not load.{" "}
        <a className="link" href={fallbackHref} rel="noopener" target="_blank">
          Book on cal.com/chanitha
        </a>
        .
      </p>
    );
  }

  return (
    <div className="cal-embed" aria-busy={state === "loading"}>
      {state === "loading" ? <CalSkeleton /> : null}
      <Cal
        namespace={NS}
        calLink={calLink}
        style={{ width: "100%", height: state === "ready" ? "100%" : 0, minHeight: state === "ready" ? 640 : 0, overflow: "auto" }}
        config={{ layout: "month_view", theme: theme === "night" ? "dark" : "light" }}
      />
    </div>
  );
}
