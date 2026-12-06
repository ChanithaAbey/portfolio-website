import type { ReactNode } from "react";

/**
 * White uppercase label on a black tab, sitting on a rule that runs across
 * (the reference's "PARTES DEL TEATRO").
 */
export function LabelTab({ children, rule = true, as: As = "p", className = "" }: { children: ReactNode; rule?: boolean; as?: "p" | "h2" | "h3"; className?: string }) {
  return (
    <div className={`label-tab ${rule ? "label-tab-rule" : ""} ${className}`}>
      <As className="label-tab-text">{children}</As>
    </div>
  );
}
