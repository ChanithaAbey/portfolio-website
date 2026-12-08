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
import { hasFinePointer } from "@/lib/motion";

const clamp = gsap.utils.clamp(-1, 1);
/** A fixed scatter per letter, so the dive looks the same on every visit. */
const scatter = (i: number) => ((i * 37 + 11) % 13) / 12;

export function setupHero(): () => void {
  const hero = document.querySelector<HTMLElement>("[data-hero]");
  const stage = hero?.querySelector<HTMLElement>(".hero-stage");
  if (!hero || !stage) return () => {};
  const off: Array<() => void> = [];

  // Pause ambient animation while the hero is off screen.
  const io = new IntersectionObserver(([e]) => hero.classList.toggle("is-away", !e.isIntersecting));
  io.observe(hero);
  off.push(() => {
    io.disconnect();
    hero.classList.remove("is-away");
  });

  off.push(setupDepth(hero));

  // The dive needs the sticky stage (CSS gives it only with motion allowed).
  if (getComputedStyle(stage).position === "sticky") setupDive(hero, stage);

  return () => off.forEach((f) => f());
}

function setupDepth(hero: HTMLElement) {
  const layers = gsap.utils.toArray<HTMLElement>("[data-depth]", hero).map((el) => ({
    d: parseFloat(el.dataset.depth || "0"),
    x: gsap.quickTo(el, "x", { duration: 1.4, ease: "power3.out" }),
    y: gsap.quickTo(el, "y", { duration: 1.4, ease: "power3.out" }),
  }));
  const to = (nx: number, ny: number) =>
    layers.forEach((l) => {
      l.x(-nx * l.d);
      l.y(-ny * l.d * 0.6);
    });

  if (hasFinePointer()) {
    let frame = 0;
    let px = 0;
    let py = 0;
    const onMove = (e: PointerEvent) => {
      // Off screen the layers rest: no tweening, so no restyling, for every
      // pointer move further down the page.
      if (hero.classList.contains("is-away")) return;
      px = (e.clientX / window.innerWidth - 0.5) * 2;
      py = (e.clientY / window.innerHeight - 0.5) * 2;
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0;
          to(px, py);
        });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }

  // Phones: tilt, where the browser allows it without a permission prompt.
  const onTilt = (e: DeviceOrientationEvent) => {
    if (e.gamma == null || e.beta == null) return;
    to(clamp(e.gamma / 25), clamp((e.beta - 45) / 25));
  };
  window.addEventListener("deviceorientation", onTilt, { passive: true });
  return () => window.removeEventListener("deviceorientation", onTilt);
}

/** How far down the veil's cloud art the clouds have thinned to paper (its mask fades from 58% to 90%). */
const CLOUD_FOOT = 0.72;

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
  const title = about?.querySelector<HTMLElement>(".about-title") ?? null;
  const veilArt = q(".hero-veil .bank-art")[0] as HTMLElement | undefined;
  let lag = 0;
  const follow = () => {
    if (!about || !title || !veilArt) return;
    const v = veilArt.getBoundingClientRect();
    // Where the title would be without the hold, and where the clouds thin out.
    const natural = title.getBoundingClientRect().top - lag;
    const next = Math.max(0, Math.round(v.top + v.height * CLOUD_FOOT - natural));
    if (next === lag) return;
    lag = next;
    about.style.setProperty("--dive-lag", `${lag}px`);
  };

  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: hero,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      invalidateOnRefresh: true,
      onUpdate: follow,
      onLeave: follow,
      onRefresh: follow,
    },
  });

  // The cue, the line and the buttons go first.
  tl.to(q(".hero-cue"), { opacity: 0, duration: 0.04 }, 0);
  tl.to(q(".hero-line, .hero-ctas"), { opacity: 0, y: -28, duration: 0.12, stagger: 0.02 }, 0);

  // First, the camera walks forward past the portico: the columns slide out and
  // up into the corners, growing a little, gone before the letters part.
  tl.to(q(".hero-col-l"), { xPercent: -115, yPercent: -5, scale: 1.12, transformOrigin: "0% 0%", duration: 0.26, ease: "power1.in" }, 0);
  tl.to(q(".hero-col-r"), { xPercent: 115, yPercent: -5, scale: 1.12, transformOrigin: "100% 0%", duration: 0.26, ease: "power1.in" }, 0);

  // Then the letters part from the middle, rise and fade into the sky.
  if (name && letters.length) {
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
      0.26,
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

  return tl;
}
