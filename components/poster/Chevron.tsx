type Dir = "up" | "down" | "left" | "right";

const ROT: Record<Dir, number> = { up: 0, right: 90, down: 180, left: 270 };

/**
 * The reference's small chevron arrow: it points from a block of text to the
 * object it describes. `boxed` is the white-on-black square version.
 */
export function Chevron({ dir = "right", boxed = false, className = "" }: { dir?: Dir; boxed?: boolean; className?: string }) {
  return (
    <span className={`chevron ${boxed ? "chevron-boxed" : ""} ${className}`} aria-hidden="true">
      <svg viewBox="0 0 12 12" style={{ transform: `rotate(${ROT[dir]}deg)` }}>
        <path d="M2 8 L6 4 L10 8" />
      </svg>
    </span>
  );
}
