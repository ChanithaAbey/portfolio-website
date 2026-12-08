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
export const MailIcon = ({ className = "w-4 h-4" }: P) => (
  <svg viewBox="0 0 16 16" className={className} {...base}>
    <path d="M2 3.5h12v9H2zM2 4l6 5 6-5" />
  </svg>
);
export const PinIcon = ({ className = "w-4 h-4" }: P) => (
  <svg viewBox="0 0 16 16" className={className} {...base}>
    <path d="M8 14.5s4.5-4.2 4.5-8A4.5 4.5 0 0 0 3.5 6.5c0 3.8 4.5 8 4.5 8z" />
    <circle cx="8" cy="6.5" r="1.6" />
  </svg>
);
export const ClockIcon = ({ className = "w-4 h-4" }: P) => (
  <svg viewBox="0 0 16 16" className={className} {...base}>
    <circle cx="8" cy="8" r="6" />
    <path d="M8 4.5V8l2.5 1.5" />
  </svg>
);
export const CalendarIcon = ({ className = "w-4 h-4" }: P) => (
  <svg viewBox="0 0 16 16" className={className} {...base}>
    <path d="M2 3.5h12v10H2zM2 6.5h12M5 2v3M11 2v3" />
  </svg>
);
/* Brand marks: filled, not stroked. */
const mark = { fill: "currentColor", "aria-hidden": true, focusable: "false" as const };
export const LinkedInIcon = ({ className = "w-4 h-4" }: P) => (
  <svg viewBox="0 0 16 16" className={className} {...mark}>
    <path d="M1.5 1.5h13v13h-13zM4 6.5v5.5h1.8V6.5zM4.9 3.6a1 1 0 1 0 0 2.1 1 1 0 0 0 0-2.1zM7.3 6.5v5.5h1.8V9c0-.9.5-1.2 1-1.2s.9.3.9 1.2v3h1.8V8.6c0-1.6-.9-2.3-2-2.3-.8 0-1.4.4-1.7.9v-.7z" fillRule="evenodd" />
  </svg>
);
export const GitHubIcon = ({ className = "w-4 h-4" }: P) => (
  <svg viewBox="0 0 16 16" className={className} {...mark}>
    <path d="M8 .2a8 8 0 0 0-2.5 15.6c.4 0 .5-.2.5-.4v-1.5c-2.2.5-2.7-1-2.7-1-.4-.9-.9-1.2-.9-1.2-.7-.5.1-.5.1-.5.8.1 1.2.8 1.2.8.7 1.3 1.9.9 2.4.7 0-.5.3-.9.5-1.1-1.8-.2-3.6-.9-3.6-4 0-.9.3-1.6.8-2.1-.1-.2-.4-1 .1-2.1 0 0 .7-.2 2.2.8a7.4 7.4 0 0 1 4 0c1.5-1 2.2-.8 2.2-.8.4 1.1.2 1.9.1 2.1.5.6.8 1.3.8 2.1 0 3.1-1.9 3.8-3.6 4 .3.3.6.8.6 1.5v2.2c0 .2.1.5.6.4A8 8 0 0 0 8 .2z" />
  </svg>
);

export const SunIcon = ({ className = "w-4 h-4" }: P) => (
  <svg viewBox="0 0 16 16" className={className} {...base}>
    <circle cx="8" cy="8" r="2.75" />
    <path d="M8 1v2M8 13v2M1 8h2M13 8h2M3.05 3.05l1.4 1.4M11.55 11.55l1.4 1.4M3.05 12.95l1.4-1.4M11.55 4.45l1.4-1.4" />
  </svg>
);
export const MoonIcon = ({ className = "w-4 h-4" }: P) => (
  <svg viewBox="0 0 16 16" className={className} {...base}>
    <path d="M13.5 10.1A5.75 5.75 0 0 1 5.9 2.5a5.75 5.75 0 1 0 7.6 7.6Z" />
  </svg>
);
export const SoundOnIcon = ({ className = "w-4 h-4" }: P) => (
  <svg viewBox="0 0 16 16" className={className} {...base}>
    <path d="M2 6h3l3.5-3v10L5 10H2zM11 5.5a3.5 3.5 0 0 1 0 5M13 3.5a6.3 6.3 0 0 1 0 9" />
  </svg>
);
export const SoundOffIcon = ({ className = "w-4 h-4" }: P) => (
  <svg viewBox="0 0 16 16" className={className} {...base}>
    <path d="M2 6h3l3.5-3v10L5 10H2zM11 6l4 4M15 6l-4 4" />
  </svg>
);
