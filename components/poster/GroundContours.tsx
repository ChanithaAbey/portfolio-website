/**
 * The contour-line field for a blue ground (BRIEF-v2.1 section 3). The page's
 * own field is fixed behind everything, so a section that paints its ground
 * hides it. This layer repeats the same fixed field inside the section, in the
 * ground's colour, clipped to the section: the lines run on across the boundary.
 */
export function GroundContours({ className = "" }: { className?: string }) {
  return (
    <div className={`ground-contours ${className}`} aria-hidden="true">
      <div className="contours-field" />
    </div>
  );
}
