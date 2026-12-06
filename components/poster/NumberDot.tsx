/** A small numbered dot pinned to part of an engraving. */
export function NumberDot({ n, x, y, label }: { n: number; x: string; y: string; label?: string }) {
  return (
    <span className="number-dot" style={{ left: x, top: y }} title={label}>
      <span aria-hidden="true">{n}</span>
      {label ? <span className="sr-only">{label}</span> : null}
    </span>
  );
}
