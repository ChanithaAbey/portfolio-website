/** Ruled cells holding the calendar's place while cal.com loads. */
export function CalSkeleton() {
  return (
    <div className="cal-skeleton ruled" aria-hidden="true">
      {Array.from({ length: 35 }, (_, i) => (
        <span key={i} />
      ))}
    </div>
  );
}
