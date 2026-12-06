/**
 * The motion layer (BRIEF 7). Loaded lazily after hydration by MotionLoader, so
 * nothing here can delay content. Every effect starts from what the server
 * rendered (fully visible, final values, meander drawn) and only animates
 * things that are still below the fold, so a slow or failed load shows
 * nothing broken.
 *
 * Under prefers-reduced-motion this does nothing at all: native scroll, no
 * parallax, no pinning (CSS turns the slabs into a list), final numbers,
 * meander fully drawn.
 *
 * Effects (and where they live):
 *   Lenis smooth scroll ............ whole page (lerp 0.1, wheelMultiplier 1)
 *   Hero dive and pointer depth ..... hero-motion.ts
 *   Parallax [data-parallax] ........ Nike
 *   About ........................... columns, medallions, flat Athena tilt (setupAbout)
 *   Achievements .................... pinned Nike scene and the wing edge (feats-motion.ts)
 *   Drift [data-drift] .............. owl coin, ship, Hermes (light, scroll-bound)
 *   Meander [data-meander] .......... dashoffset scrubbed by scroll
 *   Stacking slabs [data-slab] ...... the covered slab scales to 0.94 and dims
 *   Reveals [data-reveal] ........... 12 px fade-up on entry
 *   Word reveal [data-words] ........ Origin last sentence, Contact summary
 *   Scramble [data-scramble] ........ Skills mono labels, once
 *   Count-up [data-count] ........... Feats figures, once
 * The hero entrance and the loader are CSS (hero.css, site.css), so they run before this loads.
 */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { GSAP_EASE, prefersReducedMotion, scrambleText } from "@/lib/motion";
import { setupHero } from "./hero-motion";
import { setupFeats } from "./feats-motion";

gsap.registerPlugin(ScrollTrigger);


const below = (el: Element) => el.getBoundingClientRect().top > window.innerHeight * 0.92;
const fmt = new Intl.NumberFormat("en-GB");

let lenis: Lenis | null = null;
/** For other client code (transitions, Nav) that needs to scroll programmatically. */
export const getLenis = () => lenis;

function setupLenis() {
  lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
  lenis.on("scroll", ScrollTrigger.update);
  const raf = (t: number) => lenis?.raf(t * 1000);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);

  // In-page anchors: smooth scroll, then move focus to the target like a native jump.
  const onClick = (e: MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
    if (!a || a.target || a.classList.contains("skip-link")) return;
    const url = new URL(a.href, location.href);
    if (url.pathname !== location.pathname || !url.hash) return;
    const target = url.hash === "#top" ? document.getElementById("top") : document.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (!target) return;
    e.preventDefault();
    history.pushState(null, "", url.hash);
    lenis?.scrollTo(target, {
      // Lenis already honours scroll-padding-top (80 px, globals.css) for the fixed nav.
      duration: 1.2,
      onComplete: () => {
        if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
      },
    });
  };
  document.addEventListener("click", onClick);

  // A jump that started before this layer loaded (a native anchor scroll, which
  // Lenis halts when it takes over) is finished here, so it never stops short.
  const hashTarget = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
  if (hashTarget && Math.abs(hashTarget.getBoundingClientRect().top - 80) > 40) lenis.scrollTo(hashTarget, { duration: 1 });

  return () => {
    document.removeEventListener("click", onClick);
    gsap.ticker.remove(raf);
    lenis?.destroy();
    lenis = null;
  };
}

function setupParallax() {
  const hero = document.querySelector<HTMLElement>(".hero");
  gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
    const rate = parseFloat(el.dataset.parallax || "1");
    if (!rate || rate === 1) return;
    const inHero = hero?.contains(el);
    if (inHero && hero) {
      // Within the hero: a layer at rate r moves (r - 1) times the scroll distance.
      gsap.to(el, {
        y: () => (1 - rate) * hero.offsetHeight,
        ease: "none",
        scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true, invalidateOnRefresh: true },
      });
    } else {
      // Elsewhere: a gentle offset across the element's pass through the viewport.
      const travel = (1 - rate) * window.innerHeight;
      gsap.fromTo(
        el,
        { y: -travel / 2 },
        { y: travel / 2, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } },
      );
    }
  });

  gsap.utils.toArray<HTMLElement>("[data-drift]").forEach((el, i) => {
    const d = 18 + (i % 3) * 6;
    gsap.fromTo(
      el,
      { y: d, rotate: i % 2 ? -2 : 2 },
      { y: -d, rotate: i % 2 ? 2 : -2, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } },
    );
  });
}

function setupMeander() {
  gsap.utils.toArray<SVGPathElement>("[data-meander]").forEach((path) => {
    const svg = path.ownerSVGElement ?? path;
    // The hero border draws in with CSS on load (site.css); anything already
    // on screen when motion starts stays drawn.
    if (svg.closest(".hero") || !below(svg)) return;
    gsap.fromTo(
      path,
      { strokeDasharray: 1, strokeDashoffset: 1 },
      {
        strokeDashoffset: 0,
        ease: "none",
        scrollTrigger: { trigger: svg, start: "top 90%", end: "bottom 45%", scrub: 0.6 },
      },
    );
  });
}

/**
 * Fit each slab's sticky top to the viewport: a slab taller than the screen
 * sticks only once its bottom is visible, so its links are always reachable.
 */
function fitSlabs() {
  gsap.utils.toArray<HTMLElement>("[data-slab]").forEach((item) => {
    item.style.top = "";
    const base = parseFloat(getComputedStyle(item).top) || 0;
    const room = window.innerHeight - item.offsetHeight - 16;
    item.style.top = `${Math.min(base, room)}px`;
  });
}

function unfitSlabs() {
  ScrollTrigger.removeEventListener("refreshInit", fitSlabs);
  gsap.utils.toArray<HTMLElement>("[data-slab]").forEach((item) => (item.style.top = ""));
}

function setupSlabs() {
  const items = gsap.utils.toArray<HTMLElement>("[data-slab]");
  fitSlabs();
  ScrollTrigger.addEventListener("refreshInit", fitSlabs);
  items.forEach((item, i) => {
    const next = items[i + 1];
    const slab = item.querySelector<HTMLElement>(".slab");
    if (!next || !slab) return;
    // Only when the CSS has made the slabs sticky (it does not under reduced motion).
    if (getComputedStyle(item).position !== "sticky") return;
    gsap.to(slab, {
      scale: 0.94,
      "--dim": 1,
      ease: "none",
      transformOrigin: "center top",
      // Finishes as the next slab reaches its own sticky top.
      scrollTrigger: { trigger: next, start: "top bottom", end: () => `top ${parseFloat(getComputedStyle(next).top) || 88}px`, scrub: true, invalidateOnRefresh: true },
    });
  });
}

/**
 * About (BRIEF-v2 section 6): the text columns rise in one after another
 * (0.08 s stagger), the medallions drift on slow parallax, and the flat Athena
 * tilts a few degrees after the pointer with her shadow shifting to match.
 * The 3D Athena (AthenaStage) turns by itself, so this tilt only shows while
 * the flat render is on screen.
 */
function setupAbout() {
  const scene = document.querySelector<HTMLElement>(".about");
  if (!scene) return () => {};
  const cols = gsap.utils.toArray<HTMLElement>("[data-about-col]", scene).filter(below);
  if (cols.length) {
    gsap.set(cols, { opacity: 0.001, y: 18 });
    ScrollTrigger.batch(cols, {
      start: "top 86%",
      once: true,
      onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 0.9, ease: GSAP_EASE, stagger: 0.08, overwrite: true }),
    });
  }
  gsap.utils.toArray<HTMLElement>("[data-medallion]", scene).forEach((el) => {
    const rate = parseFloat(el.dataset.medallion || "1");
    const travel = (rate - 1) * 420;
    gsap.fromTo(el, { y: -travel / 2 }, { y: travel / 2, ease: "none", scrollTrigger: { trigger: scene, start: "top bottom", end: "bottom top", scrub: true } });
  });

  const flat = scene.querySelector<HTMLElement>(".statue-stage-flat");
  if (!flat || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return () => {};
  gsap.set(flat, { transformPerspective: 900, transformOrigin: "50% 100%" });
  const turn = gsap.quickTo(flat, "rotationY", { duration: 0.9, ease: "power3.out" });
  const lean = gsap.quickTo(flat, "rotationX", { duration: 0.9, ease: "power3.out" });
  const shadow = gsap.quickTo(flat, "--shadow-x", { duration: 0.9, ease: "power3.out" });
  const onMove = (e: PointerEvent) => {
    const x = (e.clientX / window.innerWidth) * 2 - 1;
    const y = (e.clientY / window.innerHeight) * 2 - 1;
    turn(x * 4);
    lean(-y * 1.5);
    // The light is fixed at the upper left, so the shadow slides the other way.
    shadow(-x * 10);
  };
  window.addEventListener("pointermove", onMove, { passive: true });
  return () => window.removeEventListener("pointermove", onMove);
}

function setupReveals() {
  const els = gsap.utils.toArray<HTMLElement>("[data-reveal]").filter(below);
  if (!els.length) return;
  gsap.set(els, { opacity: 0.001, y: 12 });
  ScrollTrigger.batch(els, {
    start: "top 88%",
    once: true,
    onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 0.8, ease: GSAP_EASE, stagger: 0.06, overwrite: true }),
  });
}

function setupWords() {
  gsap.utils.toArray<HTMLElement>("[data-words]").forEach((el) => {
    if (el.dataset.split) return;
    const text = el.textContent?.trim() ?? "";
    if (!text) return;
    el.dataset.split = "1";
    // Real string for assistive tech; animated words hidden from it.
    const sr = document.createElement("span");
    sr.className = "sr-only";
    sr.textContent = text;
    const vis = document.createElement("span");
    vis.setAttribute("aria-hidden", "true");
    text.split(/(\s+)/).forEach((part) => {
      if (/^\s+$/.test(part)) vis.append(part);
      else {
        const w = document.createElement("span");
        w.className = "word";
        w.textContent = part;
        vis.append(w);
      }
    });
    el.replaceChildren(sr, vis);
    const words = vis.querySelectorAll<HTMLElement>(".word");
    if (!below(el)) return;
    gsap.set(words, { opacity: 0.001, y: 6 });
    ScrollTrigger.create({
      trigger: el,
      start: "top 85%",
      once: true,
      onEnter: () => gsap.to(words, { opacity: 1, y: 0, duration: 0.6, ease: GSAP_EASE, stagger: 0.045 }),
    });
  });
}

function setupScramble() {
  gsap.utils.toArray<HTMLElement>("[data-scramble]").forEach((el) => {
    const final = el.textContent ?? "";
    if (!below(el)) return;
    ScrollTrigger.create({ trigger: el, start: "top 90%", once: true, onEnter: () => void scrambleText(el, final, 700) });
  });
}

function setupCounts() {
  gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
    const value = parseFloat(el.dataset.count || "");
    if (!Number.isFinite(value)) return;
    const final = el.textContent ?? "";
    const prefix = el.dataset.prefix ?? "";
    const suffix = el.dataset.suffix ?? "";
    const state = { v: 0 };
    const render = () => {
      el.textContent = `${prefix}${fmt.format(Math.round(state.v))}${suffix}`;
    };
    if (!below(el)) return; // already on screen: leave the final figure alone
    render();
    ScrollTrigger.create({
      trigger: el,
      start: "top 88%",
      once: true,
      onEnter: () =>
        gsap.to(state, {
          v: value,
          duration: value > 100 ? 1.2 : 0.8,
          ease: "power3.out",
          onUpdate: render,
          onComplete: () => {
            el.textContent = final; // always end on the authored string
          },
        }),
    });
  });
}

export function startMotion() {
  if (prefersReducedMotion()) {
    document.documentElement.dataset.motion = "reduced";
    return () => {};
  }
  document.documentElement.dataset.motion = "full";
  const stopLenis = setupLenis();
  let stopHero = () => {};
  let stopAbout = () => {};
  let stopFeats = () => {};
  const ctx = gsap.context(() => {
    stopHero = setupHero();
    stopAbout = setupAbout();
    stopFeats = setupFeats();
    setupParallax();
    setupMeander();
    setupSlabs();
    setupReveals();
    setupWords();
    setupScramble();
    setupCounts();
  });
  // Fonts and images change layout: re-measure once they settle.
  const refresh = () => ScrollTrigger.refresh();
  document.fonts?.ready.then(refresh);
  window.addEventListener("load", refresh, { once: true });

  // If the user turns on reduced motion mid-visit, put everything back.
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  const onChange = () => {
    if (mq.matches) {
      unfitSlabs();
      stopHero();
      stopAbout();
      stopFeats();
      ctx.revert();
      stopLenis();
      document.documentElement.dataset.motion = "reduced";
    }
  };
  mq.addEventListener("change", onChange);

  return () => {
    unfitSlabs();
    stopHero();
    stopAbout();
    stopFeats();
    mq.removeEventListener("change", onChange);
    window.removeEventListener("load", refresh);
    ctx.revert();
    stopLenis();
  };
}
