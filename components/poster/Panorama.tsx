import type { CSSProperties } from "react";
import { Art } from "@/components/effects/Art";

/**
 * A band between two sections (BRIEF-v2 section 4.1): a Piranesi view,
 * engraved full-bleed between two heavy rules, panning sideways as it passes
 * (skills-motion.ts), with its name on a tab hanging from the lower rule.
 * One heads Skills (the Temple of Saturn), one heads Contact (the Colosseum).
 *
 * `crop` is which part of the engraving's height shows: 0 the top, 1 the bottom.
 */
export function Panorama({ art, title, crop = 0.4, className = "" }: { art: string; title: string; crop?: number; className?: string }) {
  return (
    <div className={`panorama ${className}`} aria-hidden="true">
      <div className="panorama-plate">
        <div className="panorama-pan" style={{ "--crop": crop } as CSSProperties}>
          <Art id={art} decorative className="panorama-art" />
        </div>
      </div>
      <p className="panorama-tab">{title}</p>
    </div>
  );
}
