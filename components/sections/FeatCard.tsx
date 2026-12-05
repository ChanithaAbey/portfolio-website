"use client";

import { useId, useState, type ReactNode } from "react";
import { useSound } from "@/components/sound/SoundProvider";

/** Inscription card with a "details" toggle (click sound). */
export function FeatCard({
  figure,
  count,
  statement,
  source,
  children,
}: {
  figure: string;
  count?: { value: number; prefix?: string; suffix?: string };
  statement: string;
  source: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const { play } = useSound();

  return (
    <article className="feat-card">
      <p className="t-numeral feat-figure">
        <span className="sr-only">{figure}</span>
        <span
          aria-hidden="true"
          data-count={count?.value}
          data-prefix={count?.prefix ?? ""}
          data-suffix={count?.suffix ?? ""}
        >
          {figure}
        </span>
      </p>
      <h3 className="t-body mt-4 measure">{statement}</h3>
      <p className="t-label text-meta mt-4">{source}</p>
      <button
        type="button"
        className="feat-toggle js-only t-label tap mt-2"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => {
          play("click");
          setOpen((o) => !o);
        }}
      >
        <span className="feat-plus" aria-hidden="true">
          {open ? "−" : "+"}
        </span>
        Details
      </button>
      <div id={id} className={`feat-details collapsible ${open ? "is-open" : ""}`}>
        {children}
      </div>
    </article>
  );
}
