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
type Music = typeof import("@/lib/music");
let enginePromise: Promise<Engine> | null = null;
let musicPromise: Promise<Music | null> | null = null;
const loadEngine = () => (enginePromise ??= import("@/lib/sound"));

export function SoundProvider({ children, silent = false }: { children: ReactNode; silent?: boolean }) {
  const [enabled, setEnabledState] = useState(false);
  const [asked, setAsked] = useState(true);
  const engine = useRef<Engine | null>(null);
  const music = useRef<Music | null>(null);
  const unwatchHome = useRef<(() => void) | null>(null);
  const enabledRef = useRef(false);
  const pathname = usePathname();
  const pathRef = useRef(pathname);

  const stopMusic = useCallback(() => {
    unwatchHome.current?.();
    unwatchHome.current = null;
    music.current?.stopBed();
    music.current = null;
  }, []);

  // The unlock gesture, the switch and a route change can all ask at once while
  // the score is still loading: only one of them may bind it and watch the page.
  const startingMusic = useRef(false);
  const startMusic = useCallback(async () => {
    const audio = engine.current?.audioContext();
    if (!audio || !enabledRef.current || pathRef.current !== "/" || music.current || startingMusic.current) return;
    startingMusic.current = true;
    try {
      const score = await (musicPromise ??= import("@/lib/music").catch(() => {
        musicPromise = null;
        return null;
      }));
      if (!score || !enabledRef.current || pathRef.current !== "/" || music.current) return;
      music.current = score;
      score.bindContext(audio.context, audio.master);
      score.startBed();
      unwatchHome.current = score.watchHome();
    } finally {
      startingMusic.current = false;
    }
  }, []);

  useEffect(() => {
    pathRef.current = pathname;
    if (pathname === "/") void startMusic();
    else stopMusic();
  }, [pathname, startMusic, stopMusic]);

  useEffect(() => stopMusic, [stopMusic]);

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
            await e.unlockAudio();
            void startMusic();
          });
        };
        window.addEventListener("pointerdown", unlock, { once: true });
        window.addEventListener("keydown", unlock, { once: true });
      }
    } catch {}
  }, [startMusic]);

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
        if (enabledRef.current) {
          void startMusic();
          e.playSound("toggleOn");
        }
      } else {
        stopMusic();
        e.playSound("toggleOff");
        setTimeout(() => !enabledRef.current && e.silence(), 180);
      }
    });
  }, [startMusic, stopMusic]);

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
    </SoundContext.Provider>
  );
}
