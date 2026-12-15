/**
 * Stable viewport heights, measured once before first paint by the head
 * script (lib/theme.ts) and again only when the width changes on a touch
 * device. Use these, never window.innerHeight, for anything sized or scrolled
 * by the screen: innerHeight changes as a phone's browser bars slide in and
 * out, and whatever reads it recalculated mid-scroll.
 */
declare global {
  interface Window {
    /** 1% of the small (bars shown) and large (bars hidden) viewport heights, in px. */
    __vh?: { s: number; l: number };
  }
}

/** The large viewport height in px: the whole screen with the bars hidden. */
export const screenH = () => (window.__vh ? window.__vh.l * 100 : window.innerHeight);

/** The small viewport height in px: the screen with the bars shown. */
export const screenHSmall = () => (window.__vh ? window.__vh.s * 100 : window.innerHeight);
