"use client";

import type { ReactNode } from "react";
import { TransitionLink } from "@/components/transitions/TransitionLink";
import { useSound } from "@/components/sound/SoundProvider";

export function CaseLink({ href, children, label }: { href: string; children: ReactNode; label: string }) {
  const { play } = useSound();
  return (
    <TransitionLink href={href} className="btn btn-primary" data-cursor="Open" aria-label={label} onClick={() => play("click")}>
      {children}
    </TransitionLink>
  );
}
