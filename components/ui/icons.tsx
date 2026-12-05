// The few icons the site needs: inline SVG, 1.5 px stroke, square caps.
type P = { className?: string };
const base = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "square" as const,
  strokeLinejoin: "miter" as const,
  "aria-hidden": true,
  focusable: "false" as const,
};

export const ArrowRight = ({ className = "arrow w-4 h-4" }: P) => (
  <svg viewBox="0 0 16 16" className={className} {...base}>
    <path d="M2 8h11M9 4l4 4-4 4" />
  </svg>
);
export const ArrowDown = ({ className = "arrow-down w-4 h-4" }: P) => (
  <svg viewBox="0 0 16 16" className={className} {...base}>
    <path d="M8 2v11M4 9l4 4 4-4" />
  </svg>
);
export const ArrowUpRight = ({ className = "w-3.5 h-3.5" }: P) => (
  <svg viewBox="0 0 16 16" className={className} {...base}>
    <path d="M4 12l8-8M5 4h7v7" />
  </svg>
);
export const CopyIcon = ({ className = "w-4 h-4" }: P) => (
  <svg viewBox="0 0 16 16" className={className} {...base}>
    <path d="M5 5h9v9H5zM2 11V2h9" />
  </svg>
);
export const MenuIcon = ({ className = "w-5 h-5" }: P) => (
  <svg viewBox="0 0 20 20" className={className} {...base}>
    <path d="M2 6h16M2 14h16" />
  </svg>
);
export const CloseIcon = ({ className = "w-5 h-5" }: P) => (
  <svg viewBox="0 0 20 20" className={className} {...base}>
    <path d="M4 4l12 12M16 4L4 16" />
  </svg>
);
export const DownloadIcon = ({ className = "arrow-down w-4 h-4" }: P) => (
  <svg viewBox="0 0 16 16" className={className} {...base}>
    <path d="M8 2v8M4.5 6.5L8 10l3.5-3.5M2 14h12" />
  </svg>
);
export const PrintIcon = ({ className = "w-4 h-4" }: P) => (
  <svg viewBox="0 0 16 16" className={className} {...base}>
    <path d="M4 6V2h8v4M4 12H2V6h12v6h-2M4 10h8v4H4z" />
  </svg>
);
