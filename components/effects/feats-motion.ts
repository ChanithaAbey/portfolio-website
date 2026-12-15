/**
 * Achievements: Nike (BRIEF-v2 section 7). One timeline scrubbed across the
 * pinned scene (the CSS makes .feats-stage sticky inside a pin of one screen per
 * step). Between steps:
 *   - the old text rises and fades out, and only then does the next fade up
 *     into its place, so the two never sit on top of each other;
 *   - the old prints rise out, the new ones slide up, turn and settle, the back
 *     print travelling less than the front one;
 *   - the Roman numeral and the ground's tint change.
 * Across the whole scene Nike's wings move a little (scale and rotation), and
 * the progress line fills notch by notch.
 *
 * Also the wing edge on top of the blue ground sweeps sideways as the boundary
 * with About passes (BRIEF-v2 4.1).
 *
 * Only runs when the CSS has pinned the stage: phones and reduced motion get
 * the plain list, and this does nothing there.
 */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { screenH } from "@/lib/viewport";

/** Where the wave edge moves with the scroll: not phones (lib/labyrinth.ts PHONE_QUERY is the complement). */
const WAVE_MOTION_QUERY = "(min-width: 900px) and (min-height: 600px)";

/** Each hand-over takes this share of a step; the rest is a hold. */
const SWAP = 0.5;
/** Of that hand-over: the old text leaves, a short gap, then the new one arrives. */
const LEAVE = 0.22;
const GAP = 0.05;
const ARRIVE = 0.22;

// Keep these breakpoints in sync with the pinned Achievements rules in sections.css.
const PINNED_FEATS_QUERY = [
  "(prefers-reduced-motion: no-preference) and (min-width: 900px) and (min-height: 840px)",
  "(prefers-reduced-motion: no-preference) and (min-width: 1024px) and (min-height: 750px)",
  "(prefers-reduced-motion: no-preference) and (min-width: 1150px) and (min-height: 720px)",
].join(", ");

export function setupFeats(): () => void {
  const scene = document.querySelector<HTMLElement>(".feats");
  if (!scene) return () => {};

  const wave = scene.querySelector<HTMLElement>(".feats-wave");
  const media = gsap.matchMedia();
  // Larger screens only: on a phone the waves are drawn once and stay put
  // (sections.css). Moving the mask under a scrolling finger left Safari
  // drawing no waves at all.
  if (wave)
    media.add(WAVE_MOTION_QUERY, () => {
      // Tweens the mask, not the box, so the contour field inside stays put.
      // The sea rises as it arrives, and rolls to the right, the way its crests
      // break, all the while the edge is on screen, in step with the scroll.
      gsap.fromTo(wave, { "--wave-sy": 0.5 }, { "--wave-sy": 1, ease: "none", scrollTrigger: { trigger: scene, start: "top bottom", end: "top 45%", scrub: true } });
      gsap.fromTo(
        wave,
        { "--wave-x": "0px" },
        { "--wave-x": () => `${Math.round(screenH() * 0.9)}px`, ease: "none", scrollTrigger: { trigger: scene, start: "top bottom", end: "top top", scrub: true, invalidateOnRefresh: true } },
      );
    });

  media.add(PINNED_FEATS_QUERY, () => setupPinnedFeats(scene));
  return () => media.revert();
}

function setupPinnedFeats(scene: HTMLElement) {
  const pin = scene.querySelector<HTMLElement>(".feats-pin");
  const stage = scene.querySelector<HTMLElement>(".feats-stage");
  if (!pin || !stage) return;

  const steps = gsap.utils.toArray<HTMLElement>(".feat", stage);
  const romans = gsap.utils.toArray<HTMLElement>(".feats-roman", stage);
  const notches = gsap.utils.toArray<HTMLElement>(".feats-notch", stage);
  const fill = stage.querySelector<HTMLElement>(".feats-progress-fill");
  const nike = stage.querySelector<HTMLElement>(".feats-nike");
  const tint = stage.querySelector<HTMLElement>(".feats-tint");
  const n = steps.length;
  const text = (i: number) => steps[i].querySelector<HTMLElement>(".feat-text");
  const prints = (i: number) => gsap.utils.toArray<HTMLElement>(".feat-print", steps[i]);

  // Start state: only the first step's text shows. The CSS clip is cleared here,
  // so a later fade is not still masked.
  steps.forEach((_, i) => {
    gsap.set(text(i), { clipPath: "none", autoAlpha: i === 0 ? 1 : 0, y: i === 0 ? 0 : 22 });
    if (i === 0) return;
    prints(i).forEach((p, k) => gsap.set(p, { opacity: 0, y: 240 + k * 90, rotation: k % 2 ? 9 : -9 }));
  });

  const tl = gsap.timeline({ defaults: { ease: "none" } });
  for (let i = 0; i < n - 1; i++) {
    const at = i + (1 - SWAP);
    const out = text(i);
    const inn = text(i + 1);
    tl.to(out, { autoAlpha: 0, y: -22, duration: LEAVE, ease: "power2.in" }, at);
    tl.fromTo(inn, { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: ARRIVE, ease: "power2.out" }, at + LEAVE + GAP);
    prints(i).forEach((p, k) => {
      // Depth: the back print (k = 0) travels least.
      tl.to(p, { y: -(160 + k * 90), opacity: 0, rotation: k % 2 ? -6 : 6, duration: SWAP * 0.7, ease: "power1.in" }, at + k * 0.03);
    });
    prints(i + 1).forEach((p, k) => {
      tl.fromTo(
        p,
        { y: 240 + k * 90, opacity: 0, rotation: k % 2 ? 9 : -9 },
        { y: 0, opacity: 1, rotation: 0, duration: SWAP * 0.85, ease: "power3.out" },
        at + SWAP * 0.15 + k * 0.05,
      );
    });
    if (romans[i] && romans[i + 1]) {
      tl.to(romans[i], { opacity: 0, yPercent: -12, duration: SWAP * 0.6 }, at);
      tl.fromTo(romans[i + 1], { opacity: 0, yPercent: 12 }, { opacity: 0.08, yPercent: 0, duration: SWAP * 0.6 }, at + SWAP * 0.4);
    }
    // The ground drifts from cobalt towards a paler aegean and back.
    if (tint) tl.to(tint, { opacity: (i + 1) % 2 ? 0.55 : 0, duration: SWAP }, at);
  }
  tl.to({}, { duration: 1 - SWAP }); // hold on the last step
  if (nike) tl.fromTo(nike, { scale: 1, rotation: -1.4, y: 30 }, { scale: 1.07, rotation: 1.4, y: -30, duration: tl.duration() }, 0);
  if (fill) tl.fromTo(fill, { scaleY: 0 }, { scaleY: 1, duration: n - 1 }, 0);

  let current = -1;
  const mark = (p: number) => {
    // Step i is fully in at time i. It counts as current once the next text has started to arrive.
    const i = Math.min(n - 1, Math.max(0, Math.floor(p * tl.duration() + SWAP - LEAVE - GAP)));
    if (i === current) return;
    current = i;
    steps.forEach((s, k) => s.classList.toggle("is-active", k === i));
    notches.forEach((s, k) => s.classList.toggle("is-on", k <= i));
  };
  mark(0);

  ScrollTrigger.create({
    trigger: pin,
    start: "top top",
    end: "bottom bottom",
    scrub: 0.6,
    animation: tl,
    invalidateOnRefresh: true,
    onUpdate: (self) => mark(self.progress),
  });

  return () => {
    steps.forEach((step) => step.classList.remove("is-active"));
    notches.forEach((notch) => notch.classList.remove("is-on"));
  };
}
