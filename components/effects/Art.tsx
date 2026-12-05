import type { CSSProperties } from "react";
import { getArt, getCredit } from "@/lib/assets";
import { Reveal } from "./Reveal";

type Props = {
  id: string;
  className?: string;
  /** Statues: dithered two-tone with an optional cursor reveal. Engravings: cobalt ink lines. */
  mode?: "dither" | "ink";
  reveal?: boolean;
  /** Decorative layers stay aria-hidden; patrons get alt text from the credits. */
  decorative?: boolean;
  style?: CSSProperties;
  dataParallax?: string;
  /** Fallback when the asset has not been fetched yet. */
  fallback?: React.ReactNode;
  /** Load immediately (first screen). Everything else waits until it is near the viewport. */
  eager?: boolean;
};

const url = (p?: string) => (p ? `url("${p}")` : undefined);

/**
 * Public-domain museum art. Theme variants are CSS background images switched
 * by [data-theme], so only the active theme's file is downloaded.
 */
export function Art({ id, className = "", mode = "dither", reveal = false, decorative = false, style, dataParallax, fallback = null, eager = false }: Props) {
  const art = getArt(id);
  if (!art) return <>{fallback}</>;
  const credit = getCredit(id);
  const alt = decorative ? undefined : art.alt || credit?.title;
  const day = mode === "dither" ? art.files.ditherDay : art.files.inkDay;
  const night = mode === "dither" ? art.files.ditherNight : art.files.inkNight;
  const vars = {
    "--art-day": url(day),
    "--art-night": url(night),
    "--art-full": url(art.files.mono),
    aspectRatio: `${art.width} / ${art.height}`,
    ...style,
  } as CSSProperties;

  const a11y = alt ? { role: "img" as const, "aria-label": alt } : { "aria-hidden": true as const };

  if (mode === "dither" && reveal && art.files.mono) {
    return (
      <Reveal className={`art art-dither ${className}`} style={vars} a11y={a11y} dataParallax={dataParallax} lazy={!eager}>
        <span className="art-layer art-full" />
        <span className="art-layer art-top reveal-top" />
      </Reveal>
    );
  }
  return (
    <span className={`art art-${mode} ${className}`} style={vars} data-parallax={dataParallax} data-lazy={eager ? undefined : ""} {...a11y}>
      <span className="art-layer art-top" />
    </span>
  );
}
