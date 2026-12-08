/**
 * Experience: Apollo (BRIEF-v2 section 10.2). The same mechanics as
 * Achievements (feats-motion.ts), quieter:
 *   - Apollo arrives in the labyrinth's daylight: as the section comes up he
 *     rises a little and fades in, and his sun grows out of the glare;
 *   - the sun turns with the scroll for as long as the section is on screen;
 *   - in the pinned scene, the old role lifts away under a mask while the
 *     next wipes in from below, and the progress line fills notch by notch.
 *
 * Phones and reduced motion get the plain list; there only the arrival and
 * the turning sun run (and under reduced motion nothing runs at all).
 */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/** Each hand-over takes this share of a step; the rest is a hold. */
const SWAP = 0.5;

export function setupVoyage(): () => void {
  const scene = document.querySelector<HTMLElement>(".voyage");
  if (!scene) return () => {};
  const cleanups: (() => void)[] = [];

  const apollo = scene.querySelector<HTMLElement>(".voy-apollo-art");
  const sun = scene.querySelector<HTMLElement>(".voy-sun");
  const rays = scene.querySelector<SVGElement>(".voy-sun .sun");
  const light = scene.querySelector<HTMLElement>(".voy-light");

  // After the 3D labyrinth, Experience is drawn up under the scene's hand-over
  // and held there by its pin while the scene fades (sections.css, --lab-hand).
  // This is that overlap, in px: 0 anywhere else.
  const lead = () => Math.max(0, -parseFloat(getComputedStyle(scene).marginTop) - window.innerHeight);

  // Arrival: out of the glare, Apollo and the sun come up together. Under the
  // labyrinth it happens out of sight and is settled before the scene fades.
  const arrive = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: scene, start: "top bottom", end: () => (lead() > 0 ? "top 30%" : "top top"), scrub: 0.5, invalidateOnRefresh: true },
  });
  if (apollo) arrive.fromTo(apollo, { yPercent: 9, opacity: 0.0 }, { yPercent: 0, opacity: 1, ease: "power1.out" }, 0);
  if (sun) arrive.fromTo(sun, { scale: 0.55, opacity: 0 }, { scale: 1, opacity: 1, ease: "power2.out" }, 0.15);
  if (light) arrive.fromTo(light, { opacity: 1 }, { opacity: 0.35 }, 0);

  // The sun turns with the scroll: a third of a turn across the section.
  if (rays) {
    gsap.fromTo(
      rays,
      { rotation: -20 },
      { rotation: 100, ease: "none", transformOrigin: "50% 50%", scrollTrigger: { trigger: scene, start: "top bottom", end: "bottom top", scrub: 0.8 } },
    );
  }

  const pin = scene.querySelector<HTMLElement>(".voy-pin");
  const stage = scene.querySelector<HTMLElement>(".voy-stage");
  if (!pin || !stage || getComputedStyle(stage).position !== "sticky") return () => cleanups.forEach((f) => f());

  const steps = gsap.utils.toArray<HTMLElement>(".voy-step", stage);
  const notches = gsap.utils.toArray<HTMLElement>(".voy-notch", stage);
  const fill = stage.querySelector<HTMLElement>(".voy-progress-fill");
  const n = steps.length;
  const text = (i: number) => steps[i].querySelector<HTMLElement>(".voy-text");

  steps.forEach((_, i) => {
    if (i) gsap.set(text(i), { clipPath: "inset(100% 0% 0% 0%)", y: 60 });
  });

  const tl = gsap.timeline({ defaults: { ease: "none" } });
  for (let i = 0; i < n - 1; i++) {
    const at = i + (1 - SWAP);
    tl.to(text(i), { clipPath: "inset(0% 0% 100% 0%)", y: -60, duration: SWAP * 0.8, ease: "power1.in" }, at);
    tl.fromTo(
      text(i + 1),
      { clipPath: "inset(100% 0% 0% 0%)", y: 60 },
      { clipPath: "inset(0% 0% 0% 0%)", y: 0, duration: SWAP * 0.8, ease: "power2.out" },
      at + SWAP * 0.2,
    );
  }
  tl.to({}, { duration: 1 - SWAP }); // hold on the last role
  if (fill) tl.fromTo(fill, { scaleY: 0 }, { scaleY: 1, duration: n - 1 }, 0);

  let current = -1;
  const mark = (p: number) => {
    const i = Math.min(n - 1, Math.max(0, Math.floor(p * tl.duration() + SWAP * 0.5)));
    if (i === current) return;
    current = i;
    steps.forEach((s, k) => s.classList.toggle("is-active", k === i));
    notches.forEach((s, k) => s.classList.toggle("is-on", k <= i));
  };
  mark(0);

  // Scroll before the roles begin: after the labyrinth, its hand-over and a
  // dwell on the first role (sections.css, --lab-hand and --voy-dwell). It is
  // what the pin holds beyond the roles' own length (75svh each, plus a screen).
  const before = () => Math.max(0, pin.offsetHeight - ((n - 1) * 0.75 + 1) * stage.offsetHeight);

  const st = ScrollTrigger.create({
    trigger: pin,
    // The roles begin once the labyrinth has gone and the first has had its moment.
    start: () => `top top-=${before()}`,
    end: "bottom bottom",
    scrub: 0.6,
    animation: tl,
    invalidateOnRefresh: true,
    onUpdate: (self) => mark(self.progress),
  });

  // Keyboard: focusing a link in a role that is not on screen scrolls to it.
  const onFocus = (e: FocusEvent) => {
    const step = (e.target as Element).closest?.<HTMLElement>(".voy-step");
    if (!step) return;
    const i = steps.indexOf(step);
    if (i < 0 || i === current) return;
    const p = Math.min(1, (i + 0.1) / tl.duration());
    window.scrollTo({ top: st.start + (st.end - st.start) * p, behavior: "instant" as ScrollBehavior });
  };
  stage.addEventListener("focusin", onFocus);
  cleanups.push(() => stage.removeEventListener("focusin", onFocus));

  return () => cleanups.forEach((f) => f());
}
