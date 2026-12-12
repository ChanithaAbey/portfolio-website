/**
 * Reuses the active import when visitors interact as the opening finishes.
 */
let generation = 0;
let pending: Promise<void> | null = null;
let stop: (() => void) | undefined;

export function bootMotion(): Promise<void> {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.documentElement.dataset.motion = "reduced";
    return Promise.resolve();
  }
  if (pending) return pending;
  const mine = ++generation;
  pending = import("@/components/effects/MotionRoot").then((m) => {
    if (mine !== generation) return;
    stop = m.startMotion();
  });
  return pending;
}

export function haltMotion() {
  generation++;
  pending = null;
  stop?.();
  stop = undefined;
}
