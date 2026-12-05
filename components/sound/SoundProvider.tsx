"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { SOUND_ASKED_KEY, SOUND_KEY } from "@/lib/theme";
import type { SoundName } from "@/lib/sound";

type Ctx = {
  enabled: boolean;
  setEnabled: (on: boolean) => void;
  play: (name: SoundName, index?: number) => void;
  asked: boolean;
  markAsked: () => void;
};

const SoundContext = createContext<Ctx>({
  enabled: false,
  setEnabled: () => {},
  play: () => {},
  asked: true,
  markAsked: () => {},
});

export const useSound = () => useContext(SoundContext);

// The engine is only imported once sound is switched on.
type Engine = typeof import("@/lib/sound");
let enginePromise: Promise<Engine> | null = null;
const loadEngine = () => (enginePromise ??= import("@/lib/sound"));

export function SoundProvider({ children, silent = false }: { children: ReactNode; silent?: boolean }) {
  const [enabled, setEnabledState] = useState(false);
  const [asked, setAsked] = useState(true);
  const engine = useRef<Engine | null>(null);
  const enabledRef = useRef(false);

  useEffect(() => {
    try {
      const on = localStorage.getItem(SOUND_KEY) === "on";
      const wasAsked = localStorage.getItem(SOUND_ASKED_KEY) === "1";
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reading persisted prefs after hydration
      setAsked(wasAsked);
      if (on) {
        enabledRef.current = true;
        setEnabledState(true);
        // Browsers need a gesture before audio can start; unlock on the first one.
        const unlock = () => {
          loadEngine().then((e) => {
            engine.current = e;
            if (enabledRef.current) void e.unlockAudio();
          });
        };
        window.addEventListener("pointerdown", unlock, { once: true });
        window.addEventListener("keydown", unlock, { once: true });
      }
    } catch {}
  }, []);

  // All sound stops when the tab is hidden.
  useEffect(() => {
    const onVis = () => {
      const e = engine.current;
      if (!e) return;
      if (document.hidden) e.silence();
      else if (enabledRef.current) e.resume();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const setEnabled = useCallback((on: boolean) => {
    enabledRef.current = on;
    setEnabledState(on);
    try {
      localStorage.setItem(SOUND_KEY, on ? "on" : "off");
      localStorage.setItem(SOUND_ASKED_KEY, "1");
    } catch {}
    setAsked(true);
    loadEngine().then(async (e) => {
      engine.current = e;
      if (on) {
        await e.unlockAudio();
        e.playSound("toggleOn");
      } else {
        // Play the "off" tone, then suspend.
        e.playSound("toggleOff");
        setTimeout(() => !enabledRef.current && e.silence(), 160);
      }
    });
  }, []);

  const play = useCallback((name: SoundName, index = 0) => {
    if (!enabledRef.current || silent) return;
    const e = engine.current;
    if (e) e.playSound(name, index);
    else loadEngine().then((m) => (engine.current = m));
  }, [silent]);

  const markAsked = useCallback(() => {
    setAsked(true);
    try {
      localStorage.setItem(SOUND_ASKED_KEY, "1");
    } catch {}
  }, []);

  const value = useMemo(() => ({ enabled, setEnabled, play, asked, markAsked }), [enabled, setEnabled, play, asked, markAsked]);
  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>;
}
