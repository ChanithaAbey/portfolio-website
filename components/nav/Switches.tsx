"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useSound } from "@/components/sound/SoundProvider";
import { useTransition } from "@/components/transitions/TransitionProvider";
import { getTheme, restoreRootAttributes, setTheme, type Theme } from "@/lib/theme";

/**
 * Square two-state switch with mono labels. A real button with aria-pressed.
 * Its name is the visible text plus a hidden hint, so voice users can say what
 * they see (WCAG 2.5.3, label in name).
 */
function Switch({
  left,
  right,
  pressed,
  onClick,
  hint,
  testId,
}: {
  left: string;
  right: string;
  pressed: boolean;
  onClick: () => void;
  hint: string;
  testId: string;
}) {
  return (
    <button
      type="button"
      className="switch t-label"
      aria-pressed={pressed}
      onClick={onClick}
      data-testid={testId}
    >
      <span className={pressed ? "" : "is-on"}>{left}</span>
      <span aria-hidden="true" className="switch-sep">/</span>
      <span className={pressed ? "is-on" : ""}>{right}</span>
      <span className="sr-only">, {hint}</span>
    </button>
  );
}

export function Switches({ className = "" }: { className?: string }) {
  const pathname = usePathname();
  const t = useTransition();
  const { enabled, setEnabled, play } = useSound();
  const [theme, setThemeState] = useState<Theme>("day");

  useEffect(() => {
    restoreRootAttributes();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync with the attribute the head script set
    setThemeState(getTheme());
    const on = (e: Event) => setThemeState((e as CustomEvent<Theme>).detail);
    window.addEventListener("themechange", on);
    return () => window.removeEventListener("themechange", on);
  }, []);

  const isCv = pathname === "/cv";

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <Switch
        left="Story"
        right="Recruiter"
        pressed={isCv}
        hint="recruiter view"
        testId="switch-recruiter"
        onClick={() => {
          play(isCv ? "toggleOff" : "toggleOn");
          const href = isCv ? "/" : "/cv";
          if (t) t.navigate(href);
          else window.location.href = href;
        }}
      />
      <Switch
        left="Day"
        right="Night"
        pressed={theme === "night"}
        hint="night mode"
        testId="switch-theme"
        onClick={() => {
          const next = theme === "night" ? "day" : "night";
          setTheme(next);
          setThemeState(next);
          play(next === "night" ? "toggleOn" : "toggleOff");
        }}
      />
      <Switch
        left="Sound off"
        right="On"
        pressed={enabled}
        hint="sound"
        testId="switch-sound"
        onClick={() => setEnabled(!enabled)}
      />
    </div>
  );
}
