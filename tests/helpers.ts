import type { BrowserContext, Page } from "@playwright/test";

/** Skip the first-visit loader and the sound prompt unless a test is about them. */
export async function quiet(context: BrowserContext) {
  await context.addInitScript(() => {
    try {
      sessionStorage.setItem("loaded", "1");
      localStorage.setItem("sound-asked", "1");
    } catch {}
  });
}

/** Count AudioContexts created by the page, to prove silence until sound is switched on. */
export async function countAudio(context: BrowserContext) {
  await context.addInitScript(() => {
    const w = window as unknown as { __audio: number; AudioContext: typeof AudioContext };
    w.__audio = 0;
    const A = w.AudioContext;
    if (A) {
      w.AudioContext = class extends A {
        constructor(...args: ConstructorParameters<typeof AudioContext>) {
          super(...args);
          w.__audio++;
        }
      } as typeof AudioContext;
    }
  });
}

export const audioCount = (page: Page) => page.evaluate(() => (window as unknown as { __audio: number }).__audio);

export const slugs = ["optilearn", "medusa", "opticonvo", "yarnos", "quantlib"];
