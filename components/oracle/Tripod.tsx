/**
 * The Oracle's mark: the bronze tripod of Delphi with its vapour, in the
 * site's line style. The three wisps rise while an answer is on its way
 * (app/oracle.css, .tripod[data-rising]).
 */
export function Tripod({ className = "", rising = false }: { className?: string; rising?: boolean }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={`tripod ${className}`}
      data-rising={rising ? "" : undefined}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <g className="tripod-vapour">
        <path d="M18 14.5c-2.4-2.4 2-4.2-.4-7.6" />
        <path d="M24 13c-3-3 2.6-5.4-.4-9.8" />
        <path d="M30 14.5c-2.4-2.4 2-4.2-.4-7.6" />
      </g>
      <path d="M9 19h30" />
      <path d="M11.5 19c.4 6.2 5.3 9.5 12.5 9.5s12.1-3.3 12.5-9.5z" />
      <path d="M14 25 10 44M34 25l4 19M24 28.5V44" />
      <path d="M12.3 35h23.4" />
      <path d="M7.5 44H12M36 44h4.5M21.800 44h4.4" />
    </svg>
  );
}
