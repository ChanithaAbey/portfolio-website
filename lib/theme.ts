import { pixelWipe, wipeCanvas } from "@/lib/pixel-wipe";
import { MOBILE_QUERY } from "@/lib/motion";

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
 * never ran) must still release the page: after the controller's own cap
 * (3 s) and its exit (1.56 s), with room to spare. The hold starts at step 0:
 * every section below the hero (components/effects/LoaderGate.tsx).
 */
const loaderScript = `try {
  if (location.pathname === "/" && !location.hash && !sessionStorage.getItem("${LOADED_KEY}") &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    sessionStorage.setItem("${LOADED_KEY}", "1");
    document.documentElement.dataset.loading = "in";
    document.documentElement.setAttribute("data-portico-hold", "0");
    setTimeout(function () {
      if (!document.documentElement.hasAttribute("data-loading")) return;
      var plate = document.querySelector("dialog.loader[open]");
      if (plate) plate.close();
      document.documentElement.removeAttribute("data-loading");
      document.documentElement.removeAttribute("data-portico-hold");
      dispatchEvent(new Event("loader:done"));
    }, 6000);
  } else if (location.pathname === "/" && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    // A visit without the portico: the hero assembles once its images are
    // decoded (imagesScript in components/effects/LoaderGate.tsx). Released
    // here too, in case that never runs.
    document.documentElement.setAttribute("data-settle", "in");
    setTimeout(function () { document.documentElement.removeAttribute("data-settle"); }, 4000);
  }
} catch {}`;

/**
 * Labyrinth (BRIEF-v2 section 8): devices that should get the 2D version are
 * marked before first paint, so the CSS never lays out the pinned 3D scene for
 * them: only those without WebGL. Phones, slow ones and Low Power Mode
 * included, get the 3D scene, which lowers its own resolution if frames run slow.
 */
const labScript = `try{if(!window.WebGLRenderingContext)document.documentElement.setAttribute("data-lab","2d")}catch(e){}`;

/**
 * Stable viewport heights (lib/viewport.ts). A phone's browser bars change the
 * window's height as they slide in and out, and anything sized or scrolled by
 * that height recalculated mid-scroll: the hero's stage came up short, the
 * labyrinth's light uncovered a strip of Experience. So 1% of the small (bars
 * shown) and large (bars hidden) viewports is measured once, before first
 * paint, into --vh-s and --vh-l (px) and window.__vh; every viewport height in
 * the CSS and the scripts is read from them. They are measured again only
 * when the width changes (rotation), never for a height-only resize.
 *
 * Phones only (MOBILE_QUERY, lib/motion.ts). Anywhere else nothing is
 * measured: --vh-s and --vh-l stay 1svh and 1lvh (globals.css) and
 * window.__vh unset, so every height is the browser's own svh, lvh and
 * innerHeight, as before there were phone fixes.
 */
const vhScript = `try{(function(){var d=document.documentElement,w=-1,t=matchMedia("${MOBILE_QUERY}");function m(){if(!t.matches){if(window.__vh){delete window.__vh;d.style.removeProperty("--vh-s");d.style.removeProperty("--vh-l")}w=-1;return}var W=innerWidth;if(W===w)return;w=W;var a=document.createElement("div"),b=document.createElement("div");a.style.cssText=b.style.cssText="position:absolute;top:0;left:0;width:0;visibility:hidden;pointer-events:none";a.style.height="100svh";b.style.height="100lvh";d.appendChild(a);d.appendChild(b);var s=a.offsetHeight/100||innerHeight/100,l=b.offsetHeight/100||s;a.remove();b.remove();if(window.__vh&&window.__vh.s===s&&window.__vh.l===l)return;window.__vh={s:s,l:l};d.style.setProperty("--vh-s",s+"px");d.style.setProperty("--vh-l",l+"px")}m();addEventListener("resize",m)})()}catch(e){}`;

/**
 * Phones only (MOBILE_QUERY): <meta name="color-scheme" content="only light">.
 * The page is drawn light and darkens only by its own Night switch; "only"
 * is what opts it out of the browsers' automatic darkening (Chrome's auto
 * dark theme on Android, Samsung Internet's dark mode). A meta element takes
 * no media query, so it is added here, before first paint, on phones alone.
 */
const schemeScript = `try{if(matchMedia("${MOBILE_QUERY}").matches){var c=document.createElement("meta");c.name="color-scheme";c.content="only light";document.head.appendChild(c)}}catch(e){}`;

export const themeScript = `(function(){document.documentElement.setAttribute("data-js","");${vhScript}${schemeScript}${labScript}try{var t=localStorage.getItem("${THEME_KEY}");document.documentElement.setAttribute("data-theme",t==="night"?"night":"day")}catch(e){document.documentElement.setAttribute("data-theme","day")}${loaderScript}})();`;

export function getTheme(): Theme {
  if (typeof document === "undefined") return "day";
  return document.documentElement.getAttribute("data-theme") === "night" ? "night" : "day";
}

/** Browser chrome colour: the top of the hero sky in each mode (BRIEF-v2.1 2). */
export const THEME_COLOUR: Record<Theme, string> = { day: "#5068C6", night: "#0D1330" };

export function syncThemeColour(theme: Theme) {
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLOUR[theme]);
}

type ImagesReady = {
  ready: (scopes: Element[], o: { inView?: boolean; timeout?: number }) => Promise<void>;
  warm: () => Promise<void>;
};

/**
 * Decode the other theme's images for what is on screen before the toggle is
 * pressed: once the page is idle after load, and again whenever a pointer or
 * focus reaches the toggle. A switch then has almost nothing left to wait for.
 */
let warmWired = false;
export function warmThemeSwitch() {
  if (warmWired || typeof window === "undefined") return;
  warmWired = true;
  const images = () => (window as Window & { __images?: ImagesReady }).__images;
  let last = -Infinity;
  const warm = () => {
    const now = performance.now();
    if (now - last < 1500) return;
    last = now;
    images()?.warm();
  };
  const idle = () => ("requestIdleCallback" in window ? requestIdleCallback(warm, { timeout: 1200 }) : setTimeout(warm, 1500));
  // Not while the portico is up: the other theme's art would share the line with the hero's.
  const afterLoad = () => {
    if (document.documentElement.hasAttribute("data-loading")) window.addEventListener("loader:done", idle, { once: true });
    else idle();
  };
  if (document.readyState === "complete") afterLoad();
  else window.addEventListener("load", afterLoad, { once: true });
  const near = (e: Event) => {
    if ((e.target as Element | null)?.closest?.('[data-testid="switch-theme"]')) warm();
  };
  document.addEventListener("pointerover", near, { passive: true });
  document.addEventListener("focusin", near);
}

/**
 * The switch from the toggle: the blue pixel wipe covers the page, the new
 * theme is applied and the images it shows on screen are decoded (at most a
 * second), then the wipe clears, so nothing arrives late. Under reduced
 * motion, or before the wipe's canvas is mounted, the theme simply changes.
 */
let switching = false;
export async function switchTheme(theme: Theme) {
  const canvas = wipeCanvas();
  const wipe = canvas && !matchMedia("(prefers-reduced-motion: reduce)").matches ? pixelWipe(canvas) : null;
  if (!canvas || !wipe) return setTheme(theme);
  if (switching) return;
  switching = true;
  try {
    await wipe(false);
    setTheme(theme);
    await (window as Window & { __images?: ImagesReady }).__images?.ready([document.body], { inView: true, timeout: 1000 });
    // Let the new theme paint once while still covered, then clear.
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    await wipe(true);
  } finally {
    canvas.hidden = true;
    switching = false;
  }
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
    if (!window.WebGLRenderingContext) d.setAttribute("data-lab", "2d");
  } catch {}
}
