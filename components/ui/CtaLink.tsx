"use client";

import type { ReactNode } from "react";
import { useSound } from "@/components/sound/SoundProvider";

/**
 * A CTA link: hover lyre note and click sound. Hover changes colour only; the
 * button never moves.
 */
export function CtaLink({
  href,
  children,
  variant = "primary",
  download,
  cursor,
  testId,
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "ghost";
  download?: boolean;
  cursor?: string;
  testId?: string;
}) {
  const { play } = useSound();

  return (
    <a
      href={href}
      download={download}
      className={`btn btn-${variant}`}
      data-cursor={cursor}
      data-testid={testId}
      onMouseEnter={() => play("hover", variant === "primary" ? 5 : 6)}
      onClick={() => play("click")}
    >
      {children}
    </a>
  );
}
