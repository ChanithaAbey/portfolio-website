/**
 * The portico (components/effects/LoaderGate.tsx) waits for parts of the page
 * that only React can see. They report here while the plate is up.
 */
type Part = "athena" | "motion";

/** True while the portico plate is up and the doors are still shut. */
export function opening(): boolean {
  return typeof document !== "undefined" && document.documentElement.dataset.loading === "in";
}

/** Reports a part's progress, 0 to 1. Does nothing once the plate has gone. */
export function reportLoad(part: Part, fraction: number) {
  (window as Window & { __portico?: { report: (p: Part, f: number) => void } }).__portico?.report(part, fraction);
}
