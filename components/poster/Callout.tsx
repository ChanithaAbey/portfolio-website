import type { ReactNode } from "react";
import { Chevron } from "./Chevron";

/**
 * A narrow text column: short uppercase sans heading, Newsreader body (max 34ch),
 * and a chevron pointing at the object it describes (BRIEF-v2 2.1).
 */
export function Callout({
  heading,
  children,
  point,
  align = "left",
  source,
  className = "",
  headingLevel = 3,
}: {
  heading: string;
  children: ReactNode;
  /** Where the chevron points; omit for none. */
  point?: "up" | "down" | "left" | "right";
  align?: "left" | "right";
  /** A small italic note under the text, like the reference's sources. */
  source?: ReactNode;
  className?: string;
  headingLevel?: 2 | 3 | 4;
}) {
  const H = `h${headingLevel}` as "h2" | "h3" | "h4";
  return (
    <div className={`callout callout-${align} ${point ? `callout-point-${point}` : ""} ${className}`}>
      {point === "up" ? <Chevron dir="up" className="callout-chevron" /> : null}
      <H className="t-colhead">{heading}</H>
      <div className="t-book callout-body">{children}</div>
      {source ? <p className="t-source">{source}</p> : null}
      {point && point !== "up" ? <Chevron dir={point} className="callout-chevron" /> : null}
    </div>
  );
}
