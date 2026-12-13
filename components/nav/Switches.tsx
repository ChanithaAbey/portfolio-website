"use client";

import { useEffect, useState } from "react";
import { useSound } from "@/components/sound/SoundProvider";
import { getTheme, restoreRootAttributes, switchTheme, syncThemeColour, warmThemeSwitch, type Theme } from "@/lib/theme";
import { MoonIcon, SoundOffIcon, SoundOnIcon, SunIcon } from "@/components/ui/icons";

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
  className = "",
}: {
  left: string;
  right: string;
  pressed: boolean;
  onClick: () => void;
  hint: string;
  testId: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      className={`switch t-label${className ? ` ${className}` : ""}`}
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

/**
 * The nav's compact form: one square key per switch, its glyph showing the
 * current state (sun or moon, sound on or off). Still a button with
 * aria-pressed; its name is fixed ("Night mode", "Sound"), as a toggle's
 * should be, and the title says what a press does.
 */
function KeySwitch({
  label,
  pressed,
  onClick,
  title,
  testId,
  className = "",
  children,
}: {
  label: string;
  pressed: boolean;
  onClick: () => void;
  title: string;
  testId: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <button type="button" className={`nav-key${className ? ` ${className}` : ""}`} aria-pressed={pressed} onClick={onClick} title={title} data-testid={testId}>
      {children}
      <span className="sr-only">{label}</span>
    </button>
  );
}

export function Switches({ className = "", compact = false }: { className?: string; compact?: boolean }) {
  const { enabled, setEnabled, play, asked } = useSound();
  const hint = asked ? "" : "is-unasked";
  const [theme, setThemeState] = useState<Theme>("day");

  useEffect(() => {
    restoreRootAttributes();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync with the attribute the head script set
    setThemeState(getTheme());
    syncThemeColour(getTheme());
    warmThemeSwitch();
    const on = (e: Event) => setThemeState((e as CustomEvent<Theme>).detail);
    window.addEventListener("themechange", on);
    return () => window.removeEventListener("themechange", on);
  }, []);

  const toggleTheme = () => {
    const next = theme === "night" ? "day" : "night";
    switchTheme(next);
    play(next === "night" ? "toggleOn" : "toggleOff");
  };

  if (compact)
    return (
      <>
        <KeySwitch label="Night mode" pressed={theme === "night"} onClick={toggleTheme} title={theme === "night" ? "Night: switch to day" : "Day: switch to night"} testId="switch-theme">
          {theme === "night" ? <MoonIcon /> : <SunIcon />}
        </KeySwitch>
        <KeySwitch label="Sound" pressed={enabled} onClick={() => setEnabled(!enabled)} title={enabled ? "Sound on: turn off" : "Sound off: turn on"} testId="switch-sound" className={hint}>
          {enabled ? <SoundOnIcon /> : <SoundOffIcon />}
        </KeySwitch>
      </>
    );

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <Switch
        left="Day"
        right="Night"
        pressed={theme === "night"}
        hint="night mode"
        testId="switch-theme"
        onClick={toggleTheme}
      />
      <Switch
        left="Sound off"
        right="On"
        pressed={enabled}
        hint="sound"
        testId="switch-sound"
        className={hint}
        onClick={() => setEnabled(!enabled)}
      />
    </div>
  );
}
