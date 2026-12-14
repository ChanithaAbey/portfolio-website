import type { CSSProperties } from "react";
import type { LogoKey } from "@/content/experience";
import { getLogo } from "@/lib/logos";

/**
 * An organisation's logo (BRIEF-v2 section 9): one colour by default (the
 * ground's text colour, so obsidian by day and white by night), full colour
 * on hover. The mono state is a mask, so it is always crisp in either theme.
 * Without a processed file, a typographic monogram stands in.
 */
export function Logo({ id, height = 34 }: { id: LogoKey; height?: number }) {
  const logo = getLogo(id);
  if (logo.kind === "monogram") {
    return (
      <span className="logo logo-monogram" style={{ "--logo-h": `${height}px` } as CSSProperties} title={logo.name}>
        <span aria-hidden="true">{logo.letters}</span>
        <span className="sr-only">{logo.name}</span>
      </span>
    );
  }
  // Wide marks print shorter, square and tall ones taller (32 to 48 px), so they carry the same weight.
  const ratio = logo.w / logo.h;
  const h = ratio > 3.2 ? Math.round(height * 0.72) : ratio < 1.25 ? Math.round(height * 1.4) : height;
  const w = Math.min(Math.round(h * ratio), 150);
  return (
    <span className="logo" data-logo={id} style={{ "--logo-mono": `url("${logo.mono}")`, width: `var(--logo-width, ${w}px)`, height: `var(--logo-height, ${h}px)` } as CSSProperties} title={logo.name}>
      <span className="logo-mono" aria-hidden="true" />
      {/* eslint-disable-next-line @next/next/no-img-element -- a tiny mark shown on hover; next/image would add a wrapper and a loader for nothing */}
      <img className="logo-colour" src={logo.colour} alt="" width={w} height={h} loading="lazy" decoding="async" />
      <span className="sr-only">{logo.name}</span>
    </span>
  );
}
