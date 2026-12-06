/**
 * A gull in flight, drawn in code (there is no public-domain bird study good
 * enough to cut out). Black-figure in Day, pale in Night, like the silhouettes.
 * The wings flap from the body with CSS; the body sits at the viewBox origin.
 */
export function Bird({ className = "bird" }: { className?: string }) {
  return (
    <svg viewBox="-30 -14 60 24" className={className} aria-hidden="true" focusable="false">
      <g className="bird-wing">
        <path d="M0 0C-4-5-10-9-17-9C-22-9-26-7-29-4C-24-5-19-4-15-2C-10 0-5 1.5 0 2.5Z" />
      </g>
      <g className="bird-wing bird-wing-r">
        <path d="M0 0C4-5 10-9 17-9C22-9 26-7 29-4C24-5 19-4 15-2C10 0 5 1.5 0 2.5Z" />
      </g>
      <path d="M-5 1.2C-2 0 3 0 6 .8C8 1.2 9 2 9.6 2.6C7 2.6 3 3.2-1 3.2C-3 3.2-5 2.4-5 1.2Z" />
    </svg>
  );
}
