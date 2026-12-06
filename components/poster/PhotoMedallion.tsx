import Image from "next/image";
import type { CSSProperties } from "react";
import type { ResolvedPhoto } from "@/lib/photos";

/**
 * A photo set into a medallion: the solid circle as a ring around a round crop
 * (BRIEF-v2 section 6, the portrait beside Athena).
 */
export function PhotoMedallion({
  photo,
  size = 240,
  ring = 0.1,
  className = "",
  style,
  dataParallax,
}: {
  photo: ResolvedPhoto;
  size?: number;
  /** Ring width as a fraction of the size. */
  ring?: number;
  className?: string;
  style?: CSSProperties;
  dataParallax?: string;
}) {
  const inner = Math.round(size * (1 - ring * 2));
  return (
    <figure className={`medallion photo-medallion ${className}`} style={{ "--size": `${size}px`, ...style } as CSSProperties} data-parallax={dataParallax}>
      <Image
        src={photo.src}
        alt={photo.alt}
        width={inner * 2}
        height={inner * 2}
        sizes={`${inner}px`}
        className="photo-medallion-img"
        style={{ width: inner, height: inner }}
        placeholder={photo.blur ? "blur" : "empty"}
        blurDataURL={photo.blur}
      />
    </figure>
  );
}
