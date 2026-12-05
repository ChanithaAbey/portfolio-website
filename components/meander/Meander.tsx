import { labyrinthPlan, meanderBorder, wingOutline } from "@/lib/meander";

/**
 * The thread. Each segment is one SVG path drawn with stroke-dashoffset bound to
 * scroll (see MotionRoot). Rendered fully drawn by default, so it is complete
 * without JS and under reduced motion.
 */
export function MeanderBorder({ periods = 48, className = "" }: { periods?: number; className?: string }) {
  const { d, width, height } = meanderBorder(periods, 3, 1, 1);
  return (
    <svg
      className={`meander meander-border ${className}`}
      viewBox={`0 0 ${width + 2} ${height + 2}`}
      preserveAspectRatio="xMinYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <path d={d} data-meander pathLength={1} />
    </svg>
  );
}

export function MeanderLabyrinth({ className = "" }: { className?: string }) {
  const { d, size } = labyrinthPlan(8, 20);
  return (
    <svg className={`meander meander-labyrinth ${className}`} viewBox={`-2 -2 ${size + 4} ${size + 4}`} aria-hidden="true" focusable="false">
      <path d={d} data-meander pathLength={1} />
    </svg>
  );
}

export function MeanderSpine({ className = "" }: { className?: string }) {
  return (
    <svg className={`meander meander-spine ${className}`} viewBox="0 0 12 1000" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d="M6 0 V1000" data-meander pathLength={1} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function MeanderWing({ className = "" }: { className?: string }) {
  const { d, width, height } = wingOutline();
  return (
    <svg className={`meander meander-wing ${className}`} viewBox={`0 0 ${width} ${height}`} aria-hidden="true" focusable="false">
      <path d={d} data-meander pathLength={1} />
    </svg>
  );
}

/** Short maze path toward the 404 button. */
export function MeanderMaze({ className = "" }: { className?: string }) {
  return (
    <svg className={`meander meander-maze ${className}`} viewBox="0 0 240 120" aria-hidden="true" focusable="false">
      <path d="M4 116 V60 H44 V20 H92 V92 H132 V36 H180 V76 H228 V116" data-meander pathLength={1} />
    </svg>
  );
}
