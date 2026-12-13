export type Theme = "day" | "night";
export const THEME_KEY = "theme";
export const SOUND_KEY = "sound"; // "on" | "off"
export const SOUND_ASKED_KEY = "sound-asked"; // "1" once the prompt is answered

/**
 * Runs in <head> before first paint. Day is the default regardless of OS setting;
 * only an explicit choice stored in localStorage switches to Night.
 */
export const LOADED_KEY = "loaded"; // sessionStorage: the loader has shown this session

/**
 * Opt in before first paint. A partial HTML response (the portico controller
 * never ran) must still release the page: after the controller's own deadline
 * (7 s) and its exit, with room to spare.
 */
const loaderScript = `try {
  if (location.pathname === "/" && !location.hash && !sessionStorage.getItem("${LOADED_KEY}") &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    sessionStorage.setItem("${LOADED_KEY}", "1");
    document.documentElement.dataset.loading = "in";
    document.documentElement.setAttribute("data-portico-hold", "");
    setTimeout(function () {
      if (!document.documentElement.hasAttribute("data-loading")) return;
      var plate = document.querySelector("dialog.loader[open]");
      if (plate) plate.close();
      document.documentElement.removeAttribute("data-loading");
      document.documentElement.removeAttribute("data-portico-hold");
      dispatchEvent(new Event("loader:done"));
    }, 10000);
  }
} catch {}`;

/**
 * Labyrinth (BRIEF-v2 section 8): devices that should get the 2D version are
 * marked before first paint, so the CSS never lays out the pinned 3D scene for
 * them: no WebGL at all, or a phone with four cores or fewer.
 */
const labScript = `try{var c=(navigator.hardwareConcurrency||8)<=4&&matchMedia("(pointer: coarse)").matches;if(!window.WebGLRenderingContext||c)document.documentElement.setAttribute("data-lab","2d")}catch(e){}`;

export const themeScript = `(function(){document.documentElement.setAttribute("data-js","");${labScript}try{var t=localStorage.getItem("${THEME_KEY}");document.documentElement.setAttribute("data-theme",t==="night"?"night":"day")}catch(e){document.documentElement.setAttribute("data-theme","day")}${loaderScript}})();`;

export function getTheme(): Theme {
  if (typeof document === "undefined") return "day";
  return document.documentElement.getAttribute("data-theme") === "night" ? "night" : "day";
}

/** Browser chrome colour: the top of the hero sky in each mode (BRIEF-v2.1 2). */
export const THEME_COLOUR: Record<Theme, string> = { day: "#5068C6", night: "#0D1330" };

export function syncThemeColour(theme: Theme) {
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLOUR[theme]);
}

export function setTheme(theme: Theme) {
  document.documentElement.setAttribute("data-theme", theme);
  syncThemeColour(theme);
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {}
  window.dispatchEvent(new CustomEvent("themechange", { detail: theme }));
}

/**
 * Re-apply what the head script set on <html>. If React ever has to client-render
 * the root (a hydration error), it resets <html> to its JSX props and would drop
 * the stored theme and the data-js flag; this puts them back after mount.
 */
export function restoreRootAttributes() {
  const d = document.documentElement;
  d.setAttribute("data-js", "");
  try {
    d.setAttribute("data-theme", localStorage.getItem(THEME_KEY) === "night" ? "night" : "day");
  } catch {}
  try {
    const weak = (navigator.hardwareConcurrency || 8) <= 4 && matchMedia("(pointer: coarse)").matches;
    if (!window.WebGLRenderingContext || weak) d.setAttribute("data-lab", "2d");
  } catch {}
}
