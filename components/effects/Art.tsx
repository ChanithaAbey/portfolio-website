import type { CSSProperties, ReactNode } from "react";
import { getArt, getCredit, imageSet } from "@/lib/assets";

type Props = {
  id: string;
  className?: string;
  /** Decorative layers stay aria-hidden; the rest get alt text from the picks. */
  decorative?: boolean;
  style?: CSSProperties;
  dataParallax?: string;
  /** Rendered when the asset has not been generated yet. */
  fallback?: ReactNode;
  /** Load immediately (first screen). Everything else waits until it is near the viewport. */
  eager?: boolean;
};

/**
 * Public-domain museum art: realistic greyscale cutouts, black or pale-blue engravings,
 * clouds. Day and Night variants are CSS background images switched by [data-theme],
 * so only the active theme's file is downloaded.
 */
export function Art({ id, className = "", decorative = false, style, dataParallax, fallback = null, eager = false }: Props) {
  const art = getArt(id);
  if (!art) return <>{fallback}</>;
  const alt = decorative ? undefined : art.alt || getCredit(id)?.title;
  const vars = {
    "--art-day": imageSet(art.day),
    "--art-night": imageSet(art.night),
    aspectRatio: `${art.width} / ${art.height}`,
    ...style,
  } as CSSProperties;
  const a11y = alt ? { role: "img" as const, "aria-label": alt } : { "aria-hidden": true as const };
  return (
    <span className={`art art-${art.kind} ${className}`} style={vars} data-parallax={dataParallax} data-lazy={eager ? undefined : ""} {...a11y}>
      <span className="art-layer art-top" />
    </span>
  );
}
