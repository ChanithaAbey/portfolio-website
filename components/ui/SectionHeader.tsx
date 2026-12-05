import type { ReactNode } from "react";

/** Mono "III / WORKSHOP" → display "Projects" → one Switzer line. The plain title is the biggest text. */
export function SectionHeader({
  numeral,
  myth,
  title,
  summary,
  id,
  wordReveal = false,
  children,
}: {
  numeral: string;
  myth: string;
  title: string;
  summary: string;
  id: string;
  wordReveal?: boolean;
  children?: ReactNode;
}) {
  return (
    <header className="section-head relative">
      <p className="t-label" data-reveal>
        {numeral} / {myth}
      </p>
      <h2 id={`${id}-title`} className="t-section" data-reveal>
        {title}
      </h2>
      {wordReveal ? (
        <p className="t-body text-meta measure" data-words>
          {summary}
        </p>
      ) : (
        <p className="t-body text-meta measure" data-reveal>
          {summary}
        </p>
      )}
      {children}
    </header>
  );
}
