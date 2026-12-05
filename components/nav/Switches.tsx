"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useSound } from "@/components/sound/SoundProvider";
import { useTransition } from "@/components/transitions/TransitionProvider";
import { getTheme, restoreRootAttributes, setTheme, type Theme } from "@/lib/theme";

/** Square two-state switch with mono labels. A real button with aria-pressed. */
function Switch({
  left,
  right,
  pressed,
  onClick,
  label,
  testId,
}: {
  left: string;
  right: string;
  pressed: boolean;
  onClick: () => void;
  label: string;
  testId: string;
}) {
  return (
    <button
      type="button"
      className="switch t-label"
      aria-pressed={pressed}
      aria-label={label}
      onClick={onClick}
      data-testid={testId}
    >
      <span className={pressed ? "" : "is-on"}>{left}</span>
      <span aria-hidden="true" className="switch-sep">/</span>
      <span className={pressed ? "is-on" : ""}>{right}</span>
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
        label="Recruiter view"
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
        label="Night mode"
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
        label="Sound"
        testId="switch-sound"
        onClick={() => setEnabled(!enabled)}
      />
    </div>
  );
}
