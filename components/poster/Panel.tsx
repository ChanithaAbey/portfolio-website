import type { ReactNode } from "react";

/** Body text on a solid panel: cobalt with white text by day, obsidian at night. */
export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`panel t-book ${className}`}>{children}</div>;
}
