"use client";

import Link from "next/link";
import type { ComponentProps, MouseEvent } from "react";
import { useTransition } from "./TransitionProvider";

/**
 * Internal link that plays the pixel wipe. Used for page changes and for
 * in-page section jumps on the home story. Modified clicks (new tab etc.)
 * behave normally, and back/forward never go through here.
 */
export function TransitionLink({ href, onClick, ...rest }: ComponentProps<typeof Link> & { href: string }) {
  const t = useTransition();
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || !t) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0 || e.currentTarget.target || e.currentTarget.hasAttribute("download")) return;
    e.preventDefault();
    t.navigate(href);
  };
  const home = href === "/" || href.startsWith("/#");
  return <Link href={href} onClick={handle} {...rest} prefetch={home ? false : rest.prefetch} />;
}
