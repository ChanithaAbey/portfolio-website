"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { CloseIcon } from "@/components/ui/icons";
import { useSound } from "@/components/sound/SoundProvider";

export type LightboxImage = {
  /** For photos: theme pair (still duotone). For documents: a single src. */
  day?: string;
  night?: string;
  src?: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
};

/** Trigger + native <dialog>: keyboard accessible, Esc closes, focus returns. */
export function LightboxTrigger({
  image,
  children,
  className = "",
  label,
}: {
  image: LightboxImage;
  children: ReactNode;
  className?: string;
  label: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const { play } = useSound();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <>
      <button
        type="button"
        className={`lightbox-trigger ${className}`}
        onClick={() => {
          play("click");
          setOpen(true);
        }}
        aria-haspopup="dialog"
        data-cursor="Open"
      >
        {children}
        {label ? <span className="sr-only">{label}</span> : null}
      </button>
      <dialog
        ref={ref}
        className="lightbox"
        aria-label={image.caption}
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setOpen(false);
        }}
      >
        {open ? (
          <figure className="lightbox-figure">
            {image.src ? (
              <Image src={image.src} alt={image.alt} width={image.width} height={image.height} className="lightbox-img" sizes="90vw" />
            ) : (
              <>
                <Image src={image.day!} alt={image.alt} width={image.width} height={image.height} className="lightbox-img theme-day" sizes="90vw" />
                <Image src={image.night!} alt="" width={image.width} height={image.height} className="lightbox-img theme-night" sizes="90vw" />
              </>
            )}
            <figcaption className="t-label mt-3">{image.caption}</figcaption>
          </figure>
        ) : null}
        <button type="button" className="lightbox-close tap justify-center" onClick={() => setOpen(false)} autoFocus>
          <span className="sr-only">Close</span>
          <CloseIcon />
        </button>
      </dialog>
    </>
  );
}
