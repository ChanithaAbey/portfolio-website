import type { CSSProperties } from "react";

/**
 * A loose feather (Hermes's, and Icarus's), drawn in code: a curved vane with
 * a notch, its shaft and a few barbs. The vane takes `currentColor`; the
 * line work is a lighter or darker tone set by the CSS (--feather-line).
 */
export function Feather({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg className={`feather ${className}`} viewBox="0 0 24 64" style={style} aria-hidden="true" focusable="false">
      <path
        className="feather-vane"
        d="M12.4 2C17.8 9 19.6 21 18.2 33.5L16.6 31.8L17.4 37.6C16.4 45 14.6 51 12.9 56H11.3C9 50.5 6.2 44 5.4 36.2C4.4 25 6.6 10.5 12.4 2Z"
      />
      <path className="feather-line" d="M12.3 4.5C12.6 22 12.4 40 12.1 62.5" />
      <path className="feather-line feather-barb" d="M12.4 14 16.6 10.5M12.4 22 17.6 18M12.4 30 17.4 26.5M12.3 40 16.4 37M12.4 18 7.4 14M12.4 27 6.4 23M12.3 37 6.6 33.4M12.2 46 8 43" />
    </svg>
  );
}

/** The forge's anvil, as a flat black-figure silhouette. */
export function Anvil({ className = "" }: { className?: string }) {
  return (
    <svg className={`anvil ${className}`} viewBox="0 0 200 92" aria-hidden="true" focusable="false">
      <path d="M2 20C26 21 46 19.5 62 16H178V22L184 22V38H164C150 42 140 50 137 62H156L163 90H41L48 62H68C64 50 56 43 44 39C28 34 12 28 2 20Z" />
    </svg>
  );
}
