import { screenH } from "@/lib/viewport";
/**
 * The blue pixel wipe: squares of the accent colour sweep across the screen
 * from the top left, then clear the same way. Used between pages
 * (TransitionProvider) and for the theme switch (lib/theme.ts).
 */
const CELL = 24;
const STEPS = 36;
const HALF = 410;

let registered: HTMLCanvasElement | null = null;

/** The canvas the wipe paints on, rendered once by TransitionProvider. */
export function registerWipeCanvas(canvas: HTMLCanvasElement | null) {
  registered = canvas;
}

export function wipeCanvas() {
  return registered;
}

/**
 * Paint only the squares that change on this frame, at layout pixel resolution.
 * run(false) covers the screen; run(true) clears it again.
 */
export function pixelWipe(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const width = canvas.width = window.innerWidth;
  const height = canvas.height = Math.ceil(screenH());
  const cols = Math.ceil(width / CELL);
  const rows = Math.ceil(height / CELL);
  const cells: Array<Array<[number, number]>> = Array.from({ length: STEPS }, () => []);
  const ink = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#3752be";

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const jitter = ((((x * 73856093) ^ (y * 19349663)) >>> 0) % 100) / 100;
      const diagonal = (x + y) / (cols + rows);
      const bucket = Math.floor((diagonal * .8 + jitter * .2) * STEPS);
      cells[bucket].push([x * CELL, y * CELL]);
    }
  }

  let cursor = 0;
  const run = (reveal: boolean) => new Promise<void>((resolve) => {
    if (!reveal) canvas.hidden = false;
    // Timed from its first frame, so a slow frame before it skips no squares.
    let start = -1;
    const paint = (now: number) => {
      if (start < 0) start = now;
      const progress = Math.min(STEPS, Math.floor((now - start) * STEPS / HALF));
      ctx.fillStyle = ink;
      while (cursor < progress) {
        for (const [x, y] of cells[cursor]) {
          if (reveal) ctx.clearRect(x, y, CELL, CELL);
          else ctx.fillRect(x, y, CELL, CELL);
        }
        cursor++;
      }
      if (progress < STEPS) requestAnimationFrame(paint);
      else {
        cursor = 0;
        if (reveal) canvas.hidden = true;
        resolve();
      }
    };
    requestAnimationFrame(paint);
  });
  return run;
}
