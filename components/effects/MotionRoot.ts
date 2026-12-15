/**
 * The motion layer (BRIEF 7). Loaded lazily after hydration by MotionLoader, so
 * nothing here can delay content. Every effect starts from what the server
 * rendered (fully visible, final values, meander drawn) and only animates
 * things that are still below the fold, so a slow or failed load shows
 * nothing broken.
 *
 * Under prefers-reduced-motion this does nothing at all: native scroll, no
 * parallax, no pinning (CSS turns the pinned scenes into lists), final numbers,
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
 *   Projects ........................ the labyrinth runs itself (LabyrinthStage, lib/labyrinth.ts)
 *   Labyrinth to Experience ......... the hand-over never rests half-faded (handover-motion.ts)
 *   Experience ...................... Apollo's arrival, the turning sun, the pinned roles (voyage-motion.ts)
 *   Skills .......................... the panorama band's pan, embers on while on screen (skills-motion.ts)
 *   Reveals [data-reveal] ........... 12 px fade-up on entry
 *   Word reveal [data-words] ........ Origin last sentence, Contact summary
 *   Scramble [data-scramble] ........ Skills mono labels, once
 *   Count-up [data-count] ........... Feats figures, once
 * The hero entrance and the loader are CSS (hero.css, portico.css), so they run before this loads.
 */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { GSAP_EASE, prefersReducedMotion, scrambleText } from "@/lib/motion";
import { setupHero } from "./hero-motion";
import { setupFeats } from "./feats-motion";
import { setupVoyage } from "./voyage-motion";
import { setupSkills } from "./skills-motion";
import { setupEducation } from "./education-motion";
import { setupHandover } from "./handover-motion";
import { setSectionScrollDriver } from "@/lib/section-scroll";
import { screenH } from "@/lib/viewport";

gsap.registerPlugin(ScrollTrigger);
// A phone's bars sliding in or out resize the window's height only: nothing
// is measured again for that (the layout's heights are stable too, see
// lib/viewport.ts), so nothing jumps mid-scroll. A width change (rotation)
// still refreshes.
ScrollTrigger.config({ ignoreMobileResize: true });


const below = (el: Element) => el.getBoundingClientRect().top > screenH() * 0.92;
const fmt = new Intl.NumberFormat("en-GB");

function setupLenis() {
  // Touch screens scroll natively here (syncTouch is off), so Lenis has no use
  // for touch input on them, yet it listens for it on the window with
  // passive: false. A blocking touchmove listener makes every touch scroll wait
  // for the main thread before the compositor may move the page, and the main
  // thread is at its busiest on the first scroll: that was the hero's lag on a
  // first swipe. On touch-only devices its input listeners go on an element
  // that never receives events; the page still follows scrollTo and the
  // native scroll. The hand-over blocks touch itself, only while it carries
  // the page (handover-motion.ts); the portico holds with overflow: hidden.
  const touchOnly = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
  const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, ...(touchOnly ? { eventsTarget: document.createElement("div") } : {}) });
  setSectionScrollDriver(lenis);
  lenis.on("scroll", ScrollTrigger.update);
  const raf = (time: number) => lenis.raf(time * 1000);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);
  const stopHandover = setupHandover(lenis, touchOnly);

  // Set up behind the portico (MotionLoader): hold the page still until it has gone.
  // If the page's width changed meanwhile (a scrollbar came back), measure again.
  const root = document.documentElement;
  let held = false;
  const width = root.clientWidth;
  const release = () => {
    if (!held) return;
    held = false;
    lenis.start();
    if (root.clientWidth !== width) ScrollTrigger.refresh();
  };
  if (root.hasAttribute("data-loading")) {
    held = true;
    lenis.stop();
    window.addEventListener("loader:done", release, { once: true });
  }

  return () => {
    window.removeEventListener("loader:done", release);
    stopHandover();
    gsap.ticker.remove(raf);
    setSectionScrollDriver(null);
    lenis.destroy();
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
      const travel = (1 - rate) * screenH();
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
    // The hero border draws in with CSS on load (site.css); a still border
    // (data-still) and anything already on screen when motion starts stay drawn.
    if (svg.closest(".hero") || svg.hasAttribute("data-still") || !below(svg)) return;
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
  // Only while About is on screen: off it, a pointer move costs nothing.
  let inView = false;
  const io = new IntersectionObserver(([e]) => (inView = e.isIntersecting));
  io.observe(scene);
  const onMove = (e: PointerEvent) => {
    if (!inView) return;
    const x = (e.clientX / window.innerWidth) * 2 - 1;
    const y = (e.clientY / screenH()) * 2 - 1;
    turn(x * 4);
    lean(-y * 1.5);
    // The light is fixed at the upper left, so the shadow slides the other way.
    shadow(-x * 10);
  };
  window.addEventListener("pointermove", onMove, { passive: true });
  return () => {
    io.disconnect();
    window.removeEventListener("pointermove", onMove);
  };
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
  let stopVoyage = () => {};
  let stopSkills = () => {};
  let stopEducation = () => {};
  const ctx = gsap.context(() => {
    stopHero = setupHero();
    stopAbout = setupAbout();
    stopFeats = setupFeats();
    stopVoyage = setupVoyage();
    stopEducation = setupEducation();
    stopSkills = setupSkills();
    setupParallax();
    setupMeander();
    setupReveals();
    setupWords();
    setupScramble();
    setupCounts();
  });
  // Fonts and images change layout: re-measure once they settle.
  const refresh = () => ScrollTrigger.refresh();
  document.fonts?.ready.then(refresh);
  window.addEventListener("load", refresh, { once: true });
  // The labyrinth's pin grew or shrank to fit its other projects (phones).
  window.addEventListener("lab:script", refresh);

  // If the user turns on reduced motion mid-visit, put everything back.
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  const onChange = () => {
    if (mq.matches) {
      stopHero();
      stopAbout();
      stopFeats();
      stopVoyage();
      stopEducation();
      stopSkills();
      ctx.revert();
      stopLenis();
      document.documentElement.dataset.motion = "reduced";
    }
  };
  mq.addEventListener("change", onChange);

  return () => {
    stopHero();
    stopAbout();
    stopFeats();
    stopVoyage();
    stopEducation();
    stopSkills();
    mq.removeEventListener("change", onChange);
    window.removeEventListener("load", refresh);
    window.removeEventListener("lab:script", refresh);
    ctx.revert();
    stopLenis();
  };
}
