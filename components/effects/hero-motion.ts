/**
 * Hero motion (BRIEF-v2 5), started by MotionRoot inside its gsap.context, so
 * every tween and ScrollTrigger here is reverted with it.
 *
 *   Pointer depth .... each [data-depth] layer follows the pointer by up to its
 *                      value in px (portico columns 3, far clouds 4, front
 *                      cloud bank 28). On phones, device
 *                      orientation when the browser sends it without asking;
 *                      otherwise the CSS drift carries on alone.
 *   The dive ......... scrubbed across the 175svh the sticky stage holds. The
 *                      camera walks past the portico columns, the letters
 *                      part and rise, the camera pushes forward and
 *                      down through the low cloud bank: the banks swell past
 *                      the edges, the engraved Daedalus and Icarus scene that
 *                      peeks up at rest rises whole, and a last bank closes
 *                      over the frame in the colour of the About ground.
 *   Away ............. ambient CSS animation pauses when the hero is off screen.
 */
import gsap from "gsap";
import type { ScrollTrigger } from "gsap/ScrollTrigger";
import { hasFinePointer } from "@/lib/motion";
import { screenH } from "@/lib/viewport";

const clamp = gsap.utils.clamp(-1, 1);
/** A fixed scatter per letter, so the dive looks the same on every visit. */
const scatter = (i: number) => ((i * 37 + 11) % 13) / 12;

export function setupHero(): () => void {
  const hero = document.querySelector<HTMLElement>("[data-hero]");
  const stage = hero?.querySelector<HTMLElement>(".hero-stage");
  if (!hero || !stage) return () => {};
  const off: Array<() => void> = [];

  // Pause ambient animation, and release the hero's layers (hero.css), once
  // the hero is a full screen out of view. Measured with that margin so the
  // layers are already back in place before any of it scrolls into view again.
  const io = new IntersectionObserver(([e]) => hero.classList.toggle("is-away", !e.isIntersecting), { rootMargin: "100% 0px" });
  io.observe(hero);
  off.push(() => {
    io.disconnect();
    hero.classList.remove("is-away");
  });

  // The hero's faded foot (a mask, hero.css) is on for the whole visit. It used
  // to be switched on only near the end of the dive, but switching a mask on a
  // 275svh section re-layered and repainted the whole hero mid-scroll: the sky
  // and the name flashed.

  off.push(setupDepth(hero));

  // The dive needs the sticky stage (CSS gives it only with motion allowed).
  if (getComputedStyle(stage).position === "sticky") {
    off.push(setupDive(hero, stage));
    off.push(() => hero.querySelectorAll(".is-gone").forEach((el) => el.classList.remove("is-gone")));
  }

  return () => off.forEach((f) => f());
}

function setupDepth(hero: HTMLElement) {
  // One loop writes `translate` on the depth layers. It is not a GSAP tween
  // per layer, and it does not run while the page is scrolling: the dive
  // already has the frame then.
  const layers = gsap.utils.toArray<HTMLElement>("[data-depth]", hero).map((el) => ({
    el,
    d: parseFloat(el.dataset.depth || "0"),
    x: 0,
    y: 0,
    written: "",
  }));
  let nx = 0;
  let ny = 0;
  let frame = 0;

  const paint = () => {
    frame = 0;
    if (hero.classList.contains("is-away") || hero.classList.contains("is-scrolling")) return;
    let moving = false;
    for (const l of layers) {
      const tx = -nx * l.d;
      const ty = -ny * l.d * 0.6;
      l.x += (tx - l.x) * 0.14;
      l.y += (ty - l.y) * 0.14;
      if (Math.abs(tx - l.x) < 0.08) l.x = tx;
      if (Math.abs(ty - l.y) < 0.08) l.y = ty;
      if (l.x !== tx || l.y !== ty) moving = true;
      const next = `${l.x.toFixed(1)}px ${l.y.toFixed(1)}px`;
      if (next !== l.written) {
        l.written = next;
        l.el.style.translate = next;
      }
    }
    if (moving) frame = requestAnimationFrame(paint);
  };
  const kick = () => {
    if (!frame) frame = requestAnimationFrame(paint);
  };

  let scrollTimer = 0;
  const onScroll = () => {
    hero.classList.add("is-scrolling");
    window.clearTimeout(scrollTimer);
    scrollTimer = window.setTimeout(() => {
      hero.classList.remove("is-scrolling");
      kick();
    }, 90);
  };
  window.addEventListener("scroll", onScroll, { passive: true });

  let offInput = () => {};
  if (hasFinePointer()) {
    const onMove = (e: PointerEvent) => {
      if (hero.classList.contains("is-away")) return;
      nx = (e.clientX / window.innerWidth - 0.5) * 2;
      ny = (e.clientY / screenH() - 0.5) * 2;
      kick();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    offInput = () => window.removeEventListener("pointermove", onMove);
  } else {
    // Phones: tilt, where the browser allows it without a permission prompt.
    const onTilt = (e: DeviceOrientationEvent) => {
      if (hero.classList.contains("is-away") || e.gamma == null || e.beta == null) return;
      nx = clamp(e.gamma / 25);
      ny = clamp((e.beta - 45) / 25);
      kick();
    };
    window.addEventListener("deviceorientation", onTilt, { passive: true });
    offInput = () => window.removeEventListener("deviceorientation", onTilt);
  }

  return () => {
    offInput();
    window.removeEventListener("scroll", onScroll);
    window.clearTimeout(scrollTimer);
    cancelAnimationFrame(frame);
    hero.classList.remove("is-scrolling");
    layers.forEach((l) => {
      l.el.style.translate = "";
    });
  };
}

/** How far down the veil's cloud art the clouds have thinned to paper (its mask fades from 58% to 90%). */
const CLOUD_FOOT = 0.72;
/** The clear paper kept between the clouds' foot and the About title, in px. */
const CLOUD_GAP = 200;

function setupDive(hero: HTMLElement, stage: HTMLElement) {
  const q = gsap.utils.selector(hero);
  const h = () => stage.offsetHeight;
  const name = q(".hero-name")[0] as HTMLElement | undefined;
  const letters = q(".hero-name [data-letter]") as HTMLElement[];

  // About comes in with the clouds: while the dive runs, its stage (the
  // title, Athena and all around them, measured by the title) is held just
  // under the bottom of the rising cloud bank, never ahead of it over the
  // engraving. Only ever held down, so once the clouds lead, About scrolls on
  // as laid out. Set through the `translate` property (hero.css), apart from
  // any transform About's own motion uses.
  const about = hero.nextElementSibling instanceof HTMLElement && hero.nextElementSibling.matches(".about") ? hero.nextElementSibling : null;
  const held = about?.querySelector<HTMLElement>(".about-stage") ?? null;
  const title = about?.querySelector<HTMLElement>(".about-title") ?? null;
  const veil = q(".hero-veil")[0] as HTMLElement | undefined;
  const veilArt = q(".hero-veil .bank-art")[0] as HTMLElement | undefined;
  let lag = 0;
  // Geometry that only changes on a refresh (resize, fonts, images): measured
  // then, so the per-frame hold below never reads layout. Reading it each
  // frame, straight after GSAP's writes, forced a style and layout pass.
  const geo = { heroTop: 0, heroH: 0, stageH: 0, veilBase: 0, veilH: 0, titleTop: 0 };
  const veilY = () => (veil ? (gsap.getProperty(veil, "y") as number) : 0);
  const measure = () => {
    const y = window.scrollY;
    geo.heroTop = hero.getBoundingClientRect().top + y;
    geo.heroH = hero.offsetHeight;
    geo.stageH = stage.offsetHeight;
    if (!held || !title || !veilArt) return;
    const v = veilArt.getBoundingClientRect();
    geo.veilBase = v.top - stage.getBoundingClientRect().top - veilY();
    geo.veilH = v.height;
    geo.titleTop = title.getBoundingClientRect().top + y - lag;
  };
  const follow = (self: ScrollTrigger) => {
    if (!held || !title || !veilArt) return;
    // Where the veil's clouds are (the sticky stage, plus the veil's own rise),
    // and where the title would be without the hold.
    const y = self.scroll();
    const stageTop = geo.heroTop - y + Math.min(Math.max(y - geo.heroTop, 0), geo.heroH - geo.stageH);
    const vTop = stageTop + geo.veilBase + veilY();
    const natural = geo.titleTop - y;
    // The shift is written on the stage itself, not as a custom property on
    // the section: an inherited property restyles everything inside About.
    const next = Math.max(0, Math.round(vTop + geo.veilH * CLOUD_FOOT + CLOUD_GAP - natural));
    if (next === lag) return;
    lag = next;
    held.style.translate = next ? `0 ${next}px` : "";
  };

  // Touch screens: the name, the line, the buttons and the cue are not faded
  // by the dive; they scroll away with the page, as one layer (hero.css), at
  // exactly the scroll's pace while the stage holds. Fading some twenty-five
  // letters, the line and the buttons was a style write per element on every
  // frame of a phone's first scroll.
  const touch = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
  const riders = touch ? (q(".hero-center, .hero-cue") as HTMLElement[]) : [];
  let rode = NaN;
  const ride = (self: ScrollTrigger) => {
    const y = -Math.round(Math.min(Math.max(self.scroll() - geo.heroTop, 0), geo.heroH - geo.stageH));
    if (y === rode) return;
    rode = y;
    for (const el of riders) el.style.transform = y ? `translate3d(0, ${y}px, 0)` : "";
  };

  // The text the dive fades out keeps its composited layer (hero.css) until it
  // has gone, then gives it up (.is-gone): dropping an invisible layer shows
  // nothing, and an invisible layer still costs the compositor. GSAP's cached
  // opacity is read, not the computed style.
  const faders = touch ? [] : (q(".hero-cue, .hero-line, .hero-ctas, .hero-name [data-letter]") as HTMLElement[]);
  const gone = faders.map(() => false);
  const fade = () => {
    faders.forEach((el, i) => {
      const now = (gsap.getProperty(el, "opacity") as number) === 0;
      if (now === gone[i]) return;
      gone[i] = now;
      el.classList.toggle("is-gone", now);
    });
  };
  const update = (self: ScrollTrigger) => {
    follow(self);
    if (touch) ride(self);
    else fade();
  };

  // Every tween in the dive reads its starting values (and the letters their
  // spread, from layout) the first time the playhead reaches it. Left to
  // itself that is the first scroll: a long task of initialising and forced
  // layout in the dive's opening frames, on a phone a quarter of a second.
  // It is done ahead instead, in idle time once set up and again after every
  // refresh (which invalidates the tweens): the timeline is rendered through
  // to its end and straight back, in one task, so nothing is painted between.
  // Not while the page is scrolling (a refresh can come mid-scroll): then it
  // waits for the scroll to rest. Nor while the hero is still assembling (the
  // portico, or the CSS entrance: the buttons rise in after a delay): a tween
  // records its starting values as it initialises, and recorded mid-entrance
  // they would hold the buttons half-faded, or hidden, from then on.
  const root = document.documentElement;
  const entering = () =>
    root.hasAttribute("data-loading") ||
    root.getAttribute("data-settle") === "in" ||
    (hero.getAnimations?.({ subtree: true }) ?? []).some((a) => {
      if (a.playState !== "running") return false;
      return Number.isFinite(Number(a.effect?.getComputedTiming().endTime)); // the clouds drift for ever
    });
  let warmId = 0;
  const later = (f: () => void) =>
    window.requestIdleCallback ? window.requestIdleCallback(f, { timeout: 1000 }) : window.setTimeout(f, 120);
  const warm = () => {
    if (warmId) {
      if (window.cancelIdleCallback) window.cancelIdleCallback(warmId);
      else window.clearTimeout(warmId);
    }
    warmId = later(() => {
      warmId = 0;
      if (hero.classList.contains("is-scrolling") || entering()) return warm();
      const p = tl.progress();
      tl.progress(1, true).progress(p, true);
      fade();
    });
  };

  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: hero,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      invalidateOnRefresh: true,
      onUpdate: update,
      onLeave: update,
      onRefresh: (self) => {
        measure();
        update(self);
        warm();
      },
    },
  });

  // The cue, the line and the buttons go first (on touch screens they scroll
  // away instead: ride()).
  if (!touch) {
    tl.to(q(".hero-cue"), { opacity: 0, duration: 0.04 }, 0);
    tl.to(q(".hero-line, .hero-ctas"), { opacity: 0, y: -28, duration: 0.12, stagger: 0.02 }, 0);
  }

  // The camera walks forward past the portico: the columns slide out and up
  // into the corners. The letters start as the columns are leaving the frame,
  // not after they have already gone.
  tl.to(q(".hero-col-l"), { xPercent: -115, yPercent: -5, scale: 1.12, transformOrigin: "0% 0%", duration: 0.24, ease: "power1.in" }, 0);
  tl.to(q(".hero-col-r"), { xPercent: 115, yPercent: -5, scale: 1.12, transformOrigin: "100% 0%", duration: 0.24, ease: "power1.in" }, 0);

  // The letters part from the middle, rise and fade into the sky.
  if (name && letters.length && !touch) {
    tl.to(
      letters,
      {
        x: (i: number, el: HTMLElement) => {
          const n = name.getBoundingClientRect();
          const r = el.getBoundingClientRect();
          return (r.left + r.width / 2 - (n.left + n.width / 2)) * 0.55;
        },
        y: (i: number) => -parseFloat(getComputedStyle(name).fontSize) * (0.35 + scatter(i) * 0.55),
        rotate: (i: number) => (scatter(i) - 0.5) * 16,
        opacity: 0,
        duration: 0.3,
        stagger: { each: 0.006, from: "center" },
      },
      0.08,
    );
  }

  // Camera forward and down: everything above rises and grows; the nearer, the more.
  const coastH = () => (q(".hero-ground")[0] as HTMLElement | undefined)?.offsetHeight ?? 0;
  const peek = () => coastH() * (parseFloat(getComputedStyle(hero).getPropertyValue("--coast-peek")) || 0.25);
  tl.to(q(".hero-sky-layer"), { y: () => -h() * 0.1, scale: 1.12, duration: 1 }, 0);
  tl.to(q(".hero-far"), { y: () => -h() * 0.16, scale: 1.35, duration: 1 }, 0);
  tl.to(q(".hero-birds"), { y: () => -h() * 0.3, scale: 1.6, opacity: 0, duration: 0.45 }, 0);
  tl.to(q(".hero-mid"), { y: () => -h() * 0.22, scale: 2.4, duration: 0.85 }, 0);
  tl.to(q(".hero-mid"), { opacity: 0, duration: 0.25 }, 0.6);

  // Through the low cloud bank: the front one swells past the edges first.
  tl.to(q(".hero-bank-3"), { y: () => -h() * 0.18, scale: 2.6, transformOrigin: "50% 100%", duration: 0.5 }, 0);
  tl.to(q(".hero-bank-3"), { opacity: 0, duration: 0.16 }, 0.2);
  tl.to(q(".hero-bank-2"), { y: () => -h() * 0.3, scale: 1.9, transformOrigin: "50% 100%", duration: 0.65 }, 0);
  tl.to(q(".hero-bank-2"), { opacity: 0, duration: 0.18 }, 0.3);
  // The back bank never fades: it rises to the top of the frame and stays,
  // until the veil closes over it.
  tl.to(q(".hero-bank-1"), { y: () => -h() * 0.5, scale: 1.4, transformOrigin: "50% 100%", duration: 0.8 }, 0);

  // The engraved scene that peeks up at rest rises whole, then the last bank
  // closes over it.
  tl.to(q(".hero-ground"), { y: () => -(h() * 0.62 - peek()), duration: 0.6 }, 0.08);
  tl.to(q(".hero-ground"), { y: () => -(h() * 0.8 - peek()), scale: 1.25, duration: 0.3 }, 0.72);
  // It stops with its cloud edge across the top of the frame, so when the stage
  // releases, About follows straight on beneath it.
  tl.to(q(".hero-veil"), { y: () => -h() * 1.15, duration: 0.45, ease: "power1.in" }, 0.55);

  warm();
  return () => {
    for (const el of riders) el.style.transform = "";
  };
}
