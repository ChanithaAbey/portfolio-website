"use client";

import { useEffect, useState } from "react";

const fmt = () =>
  new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Colombo" }).format(new Date());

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
