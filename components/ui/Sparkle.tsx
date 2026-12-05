/** Four-point concave sparkle: the only free-standing ornament. */
export const SPARKLE_PATH =
  "M50 0 C53 30 70 47 100 50 C70 53 53 70 50 100 C47 70 30 53 0 50 C30 47 47 30 50 0 Z";

export function Sparkle({ className = "sparkle", title }: { className?: string; title?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
      focusable="false"
    >
      {title ? <title>{title}</title> : null}
      <path d={SPARKLE_PATH} fill="currentColor" />
    </svg>
  );
}
