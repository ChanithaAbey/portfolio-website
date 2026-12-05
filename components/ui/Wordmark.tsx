import { Sparkle } from "./Sparkle";

/**
 * "Chanitha" with the sparkle replacing the dot of the i. The sparkle is its own
 * SVG positioned over a dotless "ı", so it survives a font swap. Screen readers
 * get the plain name; the visual glyphs are aria-hidden.
 */
export function WordmarkWord({ split = false }: { split?: boolean }) {
  const letters = (s: string) =>
    split
      ? s.split("").map((ch, i) => (
          <span key={i} className="wm-letter" data-letter>
            {ch}
          </span>
        ))
      : s;
  return (
    <span className="wm-word" aria-hidden="true">
      {letters("Chan")}
      <span className="wm-i" data-letter={split ? "" : undefined}>
        ı
        <Sparkle className="wm-sparkle" />
      </span>
      {letters("tha")}
    </span>
  );
}

/** Small single-line wordmark for the nav. */
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`wordmark ${className}`}>
      <span className="sr-only">Chanitha</span>
      <WordmarkWord />
    </span>
  );
}

/**
 * Two-line lockup. The second line is scaled so both lines share the same width
 * (ratio measured from Ruigslay's advance widths: 4792 / 10041 = 0.4772).
 */
export function Lockup({
  as: Tag = "span",
  className = "",
  split = false,
}: {
  as?: "h1" | "span" | "p";
  className?: string;
  split?: boolean;
}) {
  return (
    <Tag className={`lockup ${className}`}>
      <span className="sr-only">Chanitha Abeygunawardena</span>
      <span className="lockup-line lockup-1" aria-hidden="true">
        <WordmarkWord split={split} />
      </span>
      <span className="lockup-line lockup-2" aria-hidden="true">
        {split
          ? "Abeygunawardena".split("").map((ch, i) => (
              <span key={i} className="wm-letter" data-letter>
                {ch}
              </span>
            ))
          : "Abeygunawardena"}
      </span>
    </Tag>
  );
}
