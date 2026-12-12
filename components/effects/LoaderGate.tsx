export const porticoImage = "/images/art/portico-landscape.webp";

/**
 * Portico controller. The browser must open the dialog before React hydrates,
 * including when JS chunks never load (see tests/loader.spec.ts). React 19 also
 * refuses to execute <script> tags rendered from components, so this string is
 * injected from <head> in app/layout.tsx.
 *
 * Hydration can clear dialog.open; PorticoHydrate (Loader.tsx) calls showModal
 * again if the plate is still in its entrance. CSS owns the frames (portico.css).
 */
export const porticoScript = `(() => {
  function start() {
    const root = document.documentElement;
    if (root.dataset.loading !== "in") return;
    const plate = document.querySelector(".loader");
    if (!plate || plate.dataset.portico === "1") return;
    plate.dataset.portico = "1";
    const skip = plate.querySelector("button");
    if (!skip) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let minimum, deadline, exit;
    function finish() {
      clearTimeout(minimum);
      clearTimeout(deadline);
      clearTimeout(exit);
      calm.removeEventListener("change", finish);
      window.removeEventListener("pagehide", finish);
      plate.removeEventListener("cancel", finish);
      skip.removeEventListener("click", finish);
      if (plate.open) plate.close();
      root.removeAttribute("data-loading");
      window.dispatchEvent(new Event("loader:done"));
    }
    function reveal() {
      if (root.dataset.loading !== "in") return;
      root.dataset.loading = "out";
      exit = setTimeout(finish, 1560);
    }
    try {
      if (!plate.open) plate.showModal();
      skip.addEventListener("click", finish);
      plate.addEventListener("cancel", finish);
      calm.addEventListener("change", finish);
      window.addEventListener("pagehide", finish);
      if (calm.matches) { finish(); return; }
      const hold = new Promise(resolve => { minimum = setTimeout(resolve, 2700); });
      const print = new Image();
      print.src = "${porticoImage}";
      Promise.allSettled([hold, print.decode(), document.fonts.load("1em Ruigslay")]).then(reveal);
      deadline = setTimeout(reveal, 3300);
    } catch { finish(); }
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();`;
