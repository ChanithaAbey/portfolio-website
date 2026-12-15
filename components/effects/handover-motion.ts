/**
 * Carry physical scrolling through the labyrinth's final fade so the page
 * comes to rest either in the maze or at the next section. Section jumps
 * pass straight through.
 *
 * Large screens only. On phones and short screens (PHONE_QUERY) the maze has
 * no fade: it ends in the doorway's light and the page scrolls on into
 * Experience (sections.css), so none of this is set up there.
 */
import type Lenis from "lenis";
import type { VirtualScrollData } from "lenis";
import { HAND_VH, PHONE_QUERY, liveScript } from "@/lib/labyrinth";

/** How long the crossing takes, in seconds. */
const CROSS = 1.4;
/** Up to the fade's edge first, if the scroll was taken over short of it. */
const GLIDE = 0.35;
const inOut = (t: number) => 0.5 - Math.cos(Math.PI * t) / 2;
const out = (t: number) => 1 - (1 - t) ** 2;

/** Holds a touch pan still while the hand-over carries the page (Lenis does not, on touch-only devices: MotionRoot). */
const block = (e: TouchEvent) => {
  if (e.cancelable) e.preventDefault();
};

export function setupHandover(lenis: Lenis, touchOnly = false): () => void {
  const pin = document.querySelector<HTMLElement>(".lab-pin");
  const stage = document.querySelector<HTMLElement>(".lab-stage");
  if (!pin || !stage) return () => {};
  const phone = window.matchMedia(PHONE_QUERY);
  let stop = () => {};
  const apply = () => {
    stop();
    stop = phone.matches ? () => {} : carry(lenis, touchOnly, pin, stage);
  };
  apply();
  phone.addEventListener("change", apply);
  return () => {
    phone.removeEventListener("change", apply);
    stop();
  };
}

function carry(lenis: Lenis, touchOnly: boolean, pin: HTMLElement, stage: HTMLElement): () => void {
  /** The fade's span of scroll, or null when the scene is not pinned (2D, reduced motion). */
  const measure = (): [number, number] | null => {
    if (getComputedStyle(stage).position !== "sticky") return null;
    const r = pin.getBoundingClientRect();
    const span = r.height - stage.offsetHeight;
    if (span <= 0) return null;
    const end = window.scrollY + r.top + span;
    return [end - (span * HAND_VH) / liveScript().total, end];
  };
  let bounds = measure();
  const resize = new ResizeObserver(() => { bounds = measure(); });
  resize.observe(document.body);
  resize.observe(pin);

  const inside = (y: number, z: [number, number]) => y > z[0] + 1 && y < z[1] - 1;

  let crossing = false;
  let heading = 1;
  let settle = 0;
  let release = 0;
  let free = () => {};

  const cross = (from: number, to: number) => {
    crossing = true;
    window.clearTimeout(settle);
    window.clearTimeout(release);
    // Held from this very input on: Lenis checks the lock after telling us about it.
    lenis.lock();
    if (touchOnly) window.addEventListener("touchmove", block, { passive: false });
    free = () => {
      window.clearTimeout(release);
      lenis.unlock();
      window.removeEventListener("touchmove", block);
      crossing = false;
    };
    // Something else took the scroll over (a nav jump, a native touch pan): let it have it.
    const overtaken = () => !!lenis.isScrolling && !lenis.userData?.handover;
    const done = () => free();
    // The fade itself always takes CROSS, however fast the page came in.
    const fade = () => {
      window.clearTimeout(release);
      if (overtaken()) return free();
      // A native touch pan can cancel the scroll without completing it.
      release = window.setTimeout(done, CROSS * 1000 + 300);
      lenis.scrollTo(to, { duration: CROSS, easing: inOut, force: true, userData: { handover: true }, onComplete: done });
    };
    if (Math.abs(lenis.animatedScroll - from) > 2) {
      release = window.setTimeout(fade, GLIDE * 1000 + 300);
      lenis.scrollTo(from, { duration: GLIDE, easing: out, force: true, userData: { handover: true }, onComplete: fade });
    } else fade();
  };

  // Wheel (and smoothed touch): where is this input taking the page?
  const onInput = ({ deltaY, event }: VirtualScrollData) => {
    if (crossing || !deltaY || event.ctrlKey) return;
    if (event.type.includes("touch") && !lenis.options.syncTouch) return; // native: see onScroll
    const z = bounds;
    if (!z) return;
    const from = lenis.targetScroll;
    const to = from + deltaY * lenis.options.wheelMultiplier;
    if (deltaY > 0 && from < z[1] - 1 && to > z[0] + 1) cross(Math.max(z[0], lenis.animatedScroll), z[1]);
    else if (deltaY < 0 && from > z[0] + 1 && to < z[1] - 1) cross(Math.min(z[1], lenis.animatedScroll), z[0]);
  };

  const onScroll = (l: Lenis) => {
    if (l.direction) heading = l.direction;
    if (crossing && l.userData?.jump) free();
    if (crossing || l.userData?.jump) return;
    const z = bounds;
    if (!z || !inside(l.animatedScroll, z)) return;
    // Anything else that stops inside (keyboard, scrollbar, a native touch pan): finish it once it is at rest.
    window.clearTimeout(settle);
    settle = window.setTimeout(() => {
      const now = bounds;
      if (!crossing && now && inside(window.scrollY, now)) cross(window.scrollY, heading > 0 ? now[1] : now[0]);
    }, 160);
  };

  const offInput = lenis.on("virtual-scroll", onInput);
  const offScroll = lenis.on("scroll", onScroll);

  return () => {
    resize.disconnect();
    offInput();
    offScroll();
    window.clearTimeout(settle);
    window.clearTimeout(release);
    if (crossing) lenis.unlock();
    window.removeEventListener("touchmove", block);
  };
}
