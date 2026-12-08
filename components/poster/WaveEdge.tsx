import { GroundContours } from "./GroundContours";

/**
 * The edge of the sea, in the ground colour of the section it tops, contours
 * and all: About gives way to Achievements as a row of breaking waves rises
 * and rolls in. The waves are a static mask, public/images/wave-edge.svg,
 * written by scripts/make-wave-edge.mjs; the motion layer lifts the mask and
 * sweeps it the way the crests break (feats-motion.ts).
 */
export function WaveEdge({ className = "" }: { className?: string }) {
  return (
    <div className={`wave-edge ${className}`} aria-hidden="true">
      <GroundContours />
    </div>
  );
}
