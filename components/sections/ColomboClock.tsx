"use client";

import { useEffect, useState } from "react";

/** Sri Lanka keeps UTC+05:30 all year (no daylight saving). */
const OFFSET_MS = (5 * 60 + 30) * 60 * 1000;
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Colombo time as HH:MM. Plain arithmetic on a fixed offset: a time-zone
 * Intl.DateTimeFormat would load ICU zone data on first use, a measurable
 * stall on a slow phone just to print a clock.
 */
const fmt = () => {
  const d = new Date(Date.now() + OFFSET_MS);
  return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
};

/** Live Colombo local time. Renders a stable label until hydrated. */
export function ColomboClock() {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the clock is client-only by nature
    setTime(fmt());
    const t = setInterval(() => setTime(fmt()), 15000);
    return () => clearInterval(t);
  }, []);
  return (
    <p className="t-label">
      Colombo <span className="tabular-nums">{time ?? "--:--"}</span> · UTC+05:30
    </p>
  );
}
