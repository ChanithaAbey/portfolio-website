import { getSilhouette } from "@/lib/assets";

/** A black-figure vase silhouette: flat black by day, white at night (currentColor). */
export function Silhouette({ name, height = 120, className = "", flip = false }: { name: string; height?: number; className?: string; flip?: boolean }) {
  const s = getSilhouette(name);
  if (!s) return null;
  return (
    <svg
      className={`silhouette ${className}`}
      viewBox={`0 0 ${s.w} ${s.h}`}
      height={height}
      width={Math.round((height * s.w) / s.h)}
      aria-hidden="true"
      style={flip ? { transform: "scaleX(-1)" } : undefined}
    >
      <path d={s.d} fillRule="evenodd" />
    </svg>
  );
}
