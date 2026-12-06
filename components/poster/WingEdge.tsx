import { GroundContours } from "./GroundContours";

/**
 * The feathered edge of a wing, in the ground colour of the section it tops,
 * contours and all (BRIEF-v2 4.1, About to Achievements: Nike's wing sweeps
 * across and reveals the next scene). The feathers are a static mask,
 * public/images/wing-edge.svg, written by scripts/make-wing-edge.mjs; the
 * motion layer sweeps the mask sideways as the boundary passes.
 */
export function WingEdge({ className = "" }: { className?: string }) {
  return (
    <div className={`wing-edge ${className}`} aria-hidden="true">
      <GroundContours />
    </div>
  );
}
