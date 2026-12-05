"use client";

import { useState, type ReactNode } from "react";
import { useSound } from "@/components/sound/SoundProvider";

/**
 * Leadership list collapsed to the first `visible` entries. Without JS the
 * whole list shows (the collapse is CSS keyed on html[data-js]).
 */
export function ShowAll({ children, total, visible }: { children: ReactNode; total: number; visible: number }) {
  const [all, setAll] = useState(false);
  const { play } = useSound();
  return (
    <div className={`show-all ${all ? "is-all" : ""}`} style={{ "--visible": visible } as React.CSSProperties} id="leadership-list">
      {children}
      <button
        type="button"
        className="btn btn-ghost js-only mt-6"
        aria-expanded={all}
        aria-controls="leadership-list"
        onClick={() => {
          play("click");
          setAll((a) => !a);
        }}
      >
        {all ? "Show fewer" : `Show all ${total}`}
      </button>
    </div>
  );
}
