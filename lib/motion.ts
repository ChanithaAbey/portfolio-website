export const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
/** GSAP equivalent of the house easing. */
export const GSAP_EASE = "expo.out";

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Phones, touch screens and short screens: the hero is a plain first screen
 * there (hero.css, hero-motion.ts), with no dive, pin or parallax.
 */
export const STILL_HERO_QUERY = "(max-width: 899px), (max-height: 599px), (hover: none) and (pointer: coarse)";

export const hasFinePointer = () =>
  typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/** Characters used by text scrambles. */
export const SCRAMBLE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#·";

/**
 * Scramble an element's text into its final value. The real string stays in
 * aria-label on the element; the animated text is aria-hidden by the caller.
 */
export function scrambleText(el: HTMLElement, finalText: string, duration = 700) {
  const start = performance.now();
  const len = finalText.length;
  return new Promise<void>((resolve) => {
    const frame = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const settled = Math.floor(p * len);
      let out = "";
      for (let i = 0; i < len; i++) {
        const ch = finalText[i];
        out += i < settled || ch === " " ? ch : SCRAMBLE_CHARS[(Math.random() * SCRAMBLE_CHARS.length) | 0];
      }
      el.textContent = out;
      if (p < 1) requestAnimationFrame(frame);
      else {
        el.textContent = finalText;
        resolve();
      }
    };
    requestAnimationFrame(frame);
  });
}
