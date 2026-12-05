"use client";

import Link from "next/link";
import type { ComponentProps, MouseEvent } from "react";
import { useTransition } from "./TransitionProvider";

/**
 * Internal link that plays the pixel wipe. Use it for navigation to and from
 * /work/[slug] and /cv. Modified clicks (new tab etc.) behave normally, and
 * back/forward never go through here, so history and scroll restore natively.
 */
export function TransitionLink({ href, onClick, ...rest }: ComponentProps<typeof Link> & { href: string }) {
  const t = useTransition();
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || !t) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (href.startsWith("#")) return;
    e.preventDefault();
    t.navigate(href);
  };
  return <Link href={href} onClick={handle} {...rest} />;
}
