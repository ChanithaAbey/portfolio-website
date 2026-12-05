export type Theme = "day" | "night";
export const THEME_KEY = "theme";
export const SOUND_KEY = "sound"; // "on" | "off"
export const SOUND_ASKED_KEY = "sound-asked"; // "1" once the prompt is answered

/**
 * Runs in <head> before first paint. Day is the default regardless of OS setting;
 * only an explicit choice stored in localStorage switches to Night.
 */
export const themeScript = `(function(){document.documentElement.setAttribute("data-js","");try{var t=localStorage.getItem("${THEME_KEY}");document.documentElement.setAttribute("data-theme",t==="night"?"night":"day")}catch(e){document.documentElement.setAttribute("data-theme","day")}})();`;

export function getTheme(): Theme {
  if (typeof document === "undefined") return "day";
  return document.documentElement.getAttribute("data-theme") === "night" ? "night" : "day";
}

export function setTheme(theme: Theme) {
  document.documentElement.setAttribute("data-theme", theme);
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {}
  window.dispatchEvent(new CustomEvent("themechange", { detail: theme }));
}
