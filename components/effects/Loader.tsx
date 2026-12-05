import { meanderBorder } from "@/lib/meander";

/**
 * First-visit loader (BRIEF 4.1). Hidden unless the head script sets
 * html[data-loading]. Pure CSS: the meander draws once, then the panel wipes
 * up at 0.95 s and is gone by 1.2 s even if JavaScript never runs.
 * The page is server-rendered underneath the whole time.
 */
export function Loader() {
  const { d, width, height } = meanderBorder(14, 3, 1, 1);
  return (
    <div className="loader" aria-hidden="true">
      <svg className="loader-meander" viewBox={`0 0 ${width + 2} ${height + 2}`} focusable="false">
        <path d={d} pathLength={1} />
      </svg>
      {/* The head script rewrites this before hydration. */}
      <span className="loader-count t-label" suppressHydrationWarning>
        000
      </span>
    </div>
  );
}
