/**
 * Icarus's wing, simplified from the hero engraving (the winged figure in the
 * coastline plate): the leading edge, seven overlapping feathers whose tips
 * make the trailing edge, and the line under it, drawn last. That line sits at
 * the height of the hero's horizon (the engraving's top edge), and on the way
 * out it runs across the screen there. Every path has pathLength 1, so the
 * controller draws each with one stroke-dashoffset (LoaderGate.tsx).
 */
const WING = [
  "M20 74C62 28 160 10 238 30",
  "M51 50C53 68 60 78 66 80C71 79 81 76 82 66",
  "M75 39C76 62 86 75 93 77C98 76 108 73 109 64",
  "M101 31C102 59 115 75 122 77C127 76 138 74 139 64",
  "M128 25C131 58 146 78 153 80C158 79 169 77 170 67",
  "M157 22C160 60 178 84 186 86C191 85 200 83 201 74",
  "M187 22C190 65 211 92 219 94C224 93 231 91 232 83",
  "M216 25C219 73 243 103 251 105C256 104 239 70 240 29",
];
/** The last stroke: centred in the drawing, at its foot. */
const HORIZON = "M10 120H244";

/**
 * The pre-loader, "ink on paper": a cobalt pen draws the wing on the hero's
 * palest sky tone as the hero loads, a counter under it running 00 to 100;
 * then its last stroke becomes the horizon and the paper dissolves into the
 * hero. Rendered with the page so it paints before any script; its CSS and
 * controller are inline in <head> (LoaderGate.tsx). Hidden from assistive
 * technology: the page under it is already there to be read.
 */
export function Loader() {
  return (
    <div className="ink" aria-hidden="true" suppressHydrationWarning>
      <div className="ink-mark">
        <svg className="ink-wing" viewBox="0 0 254 122" fill="none">
          {WING.map((d) => (
            <path key={d} d={d} pathLength={1} />
          ))}
          <path d={HORIZON} pathLength={1} />
        </svg>
      </div>
      <i className="ink-horizon" />
      <span className="ink-count" />
    </div>
  );
}
