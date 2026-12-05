"use client";

import { usePathname } from "next/navigation";

/** First focusable element on every page. Home skips to #about (BRIEF 10), other pages to #main. */
export function SkipLink() {
  const pathname = usePathname();
  return (
    <a href={pathname === "/" ? "#about" : "#main"} className="skip-link">
      Skip to content
    </a>
  );
}
