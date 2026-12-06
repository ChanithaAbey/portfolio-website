import Image from "next/image";
import type { CSSProperties } from "react";
import type { ResolvedPhoto } from "@/lib/photos";

/**
 * A photo framed like a print pinned to the page: white mat, hairline border,
 * mono caption, optional tilt. Never wider than 420 px (360 px for screenshots).
 */
export function Print({
  photo,
  width,
  tilt = 0,
  caption = true,
  className = "",
  style,
  priority = false,
}: {
  photo: ResolvedPhoto;
  /** Display width in CSS px; capped at 420 (360 for screenshots). */
  width?: number;
  tilt?: number;
  caption?: boolean;
  className?: string;
  style?: CSSProperties;
  priority?: boolean;
}) {
  const cap = photo.screenshot ? 360 : 420;
  const w = Math.min(width ?? cap, cap);
  const h = Math.round((w * photo.height) / photo.width);
  return (
    <figure className={`print ${className}`} style={{ "--tilt": `${tilt}deg`, width: `min(${w + 16}px, 100%)`, ...style } as CSSProperties}>
      <Image
        src={photo.src}
        alt={photo.alt}
        width={w * 2}
        height={h * 2}
        sizes={`${w}px`}
        className="print-img"
        placeholder={photo.blur ? "blur" : "empty"}
        blurDataURL={photo.blur}
        priority={priority}
      />
      {caption ? <figcaption className="print-cap">{photo.caption}</figcaption> : null}
    </figure>
  );
}
