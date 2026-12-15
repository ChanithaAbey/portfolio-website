import type Lenis from "lenis";

let driver: Lenis | null = null;

export function setSectionScrollDriver(lenis: Lenis | null) {
  driver = lenis;
}

export function sectionFromHash(hash: string) {
  try {
    return document.getElementById(decodeURIComponent(hash.slice(1)) || "top");
  } catch {
    return null;
  }
}

export function sectionScrollTop(target: HTMLElement) {
  if (target.id === "top") return 0;
  const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
  // The real limit of the scroll, bars and all: a clamp, not a size, so the
  // live height is the right one here (lib/viewport.ts for everything else).
  const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  return Math.min(max, Math.max(0, Math.round(window.scrollY + target.getBoundingClientRect().top - padding - margin)));
}

export function jumpToSection(target: HTMLElement | null) {
  const y = target ? sectionScrollTop(target) : 0;
  if (driver) {
    driver.unlock();
    driver.resize();
    driver.scrollTo(y, { force: true, immediate: true, userData: { jump: true } });
  } else {
    window.scrollTo({ top: y, behavior: "instant" });
  }
}

export function focusSection(target: HTMLElement | null) {
  if (!target) return;
  if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
  target.focus({ preventScroll: true });
}

export const nextPaint = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
