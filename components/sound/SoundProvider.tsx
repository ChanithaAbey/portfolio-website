"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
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
  const pathname = usePathname();
  const pathRef = useRef(pathname);
  useEffect(() => {
    pathRef.current = pathname;
  }, [pathname]);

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
          loadEngine().then(async (e) => {
            engine.current = e;
            if (!enabledRef.current) return;
            e.setRoute(pathRef.current);
            await e.unlockAudio();
            e.startBed();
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
        e.setRoute(pathRef.current);
        await e.unlockAudio();
        e.startBed();
        e.playSound("toggleOn");
      } else {
        e.stopBed();
        e.playSound("toggleOff");
        setTimeout(() => !enabledRef.current && e.silence(), 180);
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
  return (
    <SoundContext.Provider value={value}>
      {children}
      <SceneBed enabled={enabled} />
    </SoundContext.Provider>
  );
}

/**
 * Points the bed at the page. /cv stays silent. The home page gets the scene
 * cues; any other route keeps the bed, without them. Runs only while sound is on,
 * but the route is always known, so turning sound on while reading the CV does
 * not start the music.
 */
function SceneBed({ enabled }: { enabled: boolean }) {
  const pathname = usePathname();
  useEffect(() => {
    if (!enabled) return;
    let dead = false;
    let unwatch = () => {};
    void loadEngine().then((m) => {
      if (dead) return;
      m.setRoute(pathname);
      if (pathname === "/") unwatch = m.watchHome();
    });
    return () => {
      dead = true;
      unwatch();
    };
  }, [enabled, pathname]);
  return null;
}
