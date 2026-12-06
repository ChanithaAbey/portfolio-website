import type { CSSProperties, ReactNode } from "react";
import { Art } from "@/components/effects/Art";

/**
 * A statue on an Ionic column pedestal (BRIEF-v2 2.1), built from two real
 * marble photographs: an Ionic capital (The Met 242347) on the fluted shaft of
 * a column (The Met 250646, its own Corinthian top hidden behind the capital).
 * The shaft fades out at the foot. The statue stands on the capital and may
 * break out of its box.
 */
export function Pedestal({
  statue,
  figure,
  width = 360,
  column = 0.7,
  children,
  className = "",
  style,
  eager = false,
}: {
  statue: string;
  /** Rendered in place of the flat statue, such as a 3D stage that holds the flat one as its fallback. */
  figure?: ReactNode;
  /** Statue width in CSS px. */
  width?: number;
  /** Visible shaft height as a fraction of the statue width. */
  column?: number;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
  eager?: boolean;
}) {
  return (
    <div className={`pedestal ${className}`} style={{ "--w": `${width}px`, "--col": column, ...style } as CSSProperties}>
      <div className="pedestal-statue">{figure ?? <Art id={statue} eager={eager} />}</div>
      <div className="pedestal-capital" aria-hidden="true">
        <Art id="capital" decorative eager={eager} />
      </div>
      <div className="pedestal-shaft" aria-hidden="true">
        <Art id="column" decorative eager={eager} />
      </div>
      {children}
    </div>
  );
}
