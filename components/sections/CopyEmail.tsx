"use client";

import { useState } from "react";
import { CopyIcon } from "@/components/ui/icons";
import { useSound } from "@/components/sound/SoundProvider";
import { scrambleText, prefersReducedMotion } from "@/lib/motion";

export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  const { play } = useSound();

  return (
    <span className="flex flex-wrap items-center gap-3">
      <a className="link tap" href={`mailto:${email}`}>
        {email}
      </a>
      <button
        type="button"
        className="copy-btn tap justify-center t-label"
        onClick={async (e) => {
          const label = e.currentTarget.querySelector<HTMLElement>("[data-copied]");
          try {
            await navigator.clipboard.writeText(email);
          } catch {
            return;
          }
          play("click");
          setCopied(true);
          if (label && !prefersReducedMotion()) void scrambleText(label, "Copied", 450);
          setTimeout(() => setCopied(false), 2200);
        }}
      >
        <CopyIcon />
        <span className="sr-only">Copy email address</span>
        <span aria-hidden="true" data-copied className={copied ? "" : "sr-only"}>
          Copied
        </span>
      </button>
      <span role="status" className="sr-only">
        {copied ? "Email address copied" : ""}
      </span>
    </span>
  );
}
