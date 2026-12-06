import type { CSSProperties } from "react";
import { Art } from "@/components/effects/Art";

/**
 * A solid circle holding an artefact, like a stamp between text columns:
 * cobalt by day, obsidian at night. `spill` lets the artefact break out of
 * the circle, as the reference's kylix does.
 */
export function Medallion({
  art,
  size = 180,
  spill = 0.92,
  className = "",
  style,
  dataParallax,
}: {
  art: string;
  size?: number;
  /** Artefact width as a fraction of the circle. Above 1 it breaks out. */
  spill?: number;
  className?: string;
  style?: CSSProperties;
  dataParallax?: string;
}) {
  return (
    <div className={`medallion ${className}`} style={{ "--size": `${size}px`, "--spill": spill, ...style } as CSSProperties} data-parallax={dataParallax}>
      <div className="medallion-art">
        <Art id={art} />
      </div>
    </div>
  );
}
