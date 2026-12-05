"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useSound } from "@/components/sound/SoundProvider";
import { hasFinePointer, prefersReducedMotion } from "@/lib/motion";

/**
 * The two primary CTAs: hover lyre note, click sound, and a magnetic pull of at
 * most 6 px on fine pointers only.
 */
export function CtaLink({
  href,
  children,
  variant = "primary",
  download,
  cursor,
  testId,
  magnetic = true,
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "ghost";
  download?: boolean;
  cursor?: string;
  testId?: string;
  magnetic?: boolean;
}) {
  const ref = useRef<HTMLAnchorElement>(null);
  const { play } = useSound();

  useEffect(() => {
    const el = ref.current;
    if (!el || !magnetic || !hasFinePointer() || prefersReducedMotion()) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const dx = ((e.clientX - (r.left + r.width / 2)) / (r.width / 2)) * 6;
      const dy = ((e.clientY - (r.top + r.height / 2)) / (r.height / 2)) * 6;
      el.style.transform = `translate(${Math.max(-6, Math.min(6, dx))}px, ${Math.max(-6, Math.min(6, dy))}px)`;
    };
    const leave = () => (el.style.transform = "");
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [magnetic]);

  return (
    <a
      ref={ref}
      href={href}
      download={download}
      className={`btn btn-${variant} magnetic`}
      data-cursor={cursor}
      data-testid={testId}
      onMouseEnter={() => play("hover", variant === "primary" ? 5 : 6)}
      onClick={() => play("click")}
    >
      {children}
    </a>
  );
}
