import Image from "next/image";
import type { ResolvedPhoto } from "@/lib/photos";
import { LightboxTrigger } from "./Lightbox";

/**
 * Ruled evidence plate: hairline frame, duotone photo in both themes, mono FIG
 * caption. Only ever rendered for consented photos (see lib/photos.ts).
 */
export function PhotoPlate({
  photo,
  fig,
  sizes = "(min-width: 900px) 33vw, 100vw",
  className = "",
  aspect,
}: {
  photo: ResolvedPhoto;
  fig: string;
  sizes?: string;
  className?: string;
  aspect?: string;
}) {
  const caption = fig ? `FIG. ${fig} / ${photo.caption}` : photo.caption;
  return (
    <figure className={`plate ${className}`}>
      <LightboxTrigger
        label={`Open photo: ${photo.caption}`}
        image={{ day: photo.day, night: photo.night, alt: photo.alt, caption, width: photo.width, height: photo.height }}
        className="plate-frame"
      >
        <span className="plate-img" style={aspect ? { aspectRatio: aspect } : { aspectRatio: `${photo.width} / ${photo.height}` }}>
          <Image
            src={photo.day}
            alt={photo.alt}
            fill
            sizes={sizes}
            className="theme-day object-cover"
            placeholder={photo.blur ? "blur" : "empty"}
            blurDataURL={photo.blur}
          />
          <Image src={photo.night} alt="" fill sizes={sizes} className="theme-night object-cover" />
        </span>
      </LightboxTrigger>
      <figcaption className="t-label text-meta mt-2">{caption}</figcaption>
    </figure>
  );
}
