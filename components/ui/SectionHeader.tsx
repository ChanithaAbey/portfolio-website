import type { ReactNode } from "react";

/**
 * A section title in the display face. No eyebrow and no tagline (BRIEF-v2 2.3):
 * the title can sit anywhere in the composition, so the wrapper is optional.
 */
export function SectionHeader({
  id,
  title,
  className = "",
  children,
}: {
  id: string;
  title: string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <header className={`section-head relative ${className}`}>
      <h2 id={`${id}-title`} className="t-section" data-reveal>
        {title}
      </h2>
      {children}
    </header>
  );
}
