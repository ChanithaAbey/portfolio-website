/**
 * Experience: Apollo (BRIEF-v2 section 10.2). The same mechanics as
 * Achievements (feats-motion.ts), quieter:
 *   - Apollo arrives in the labyrinth's daylight: as the section comes up he
 *     rises a little and fades in, and his sun grows out of the glare;
 *   - the sun turns with the scroll for as long as the section is on screen;
 *   - in the pinned scene, the old role rises and fades out, and only then
 *     does the next fade up into its place, so the two never overlap. The
 *     progress line fills notch by notch.
 *
 * Phones and reduced motion get the plain list; there only the arrival and
 * the turning sun run (and under reduced motion nothing runs at all).
 */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { screenH } from "@/lib/viewport";

/** Each hand-over takes this share of a step; the rest is a hold. */
const SWAP = 0.5;
/** Of that hand-over: the old role leaves, a short gap, then the new one arrives. */
const LEAVE = 0.22;
const GAP = 0.05;
const ARRIVE = 0.22;

export function setupVoyage(): () => void {
  const scene = document.querySelector<HTMLElement>(".voyage");
  if (!scene) return () => {};

  const apollo = scene.querySelector<HTMLElement>(".voy-apollo-art");
  const sun = scene.querySelector<HTMLElement>(".voy-sun");
  const rays = scene.querySelector<SVGElement>(".voy-sun .sun");
  const light = scene.querySelector<HTMLElement>(".voy-light");

  // After the 3D labyrinth, Experience is drawn up under the scene's hand-over
  // and held there by its pin while the scene fades (sections.css, --lab-hand).
  // This is that overlap, in px: 0 anywhere else.
  const lead = () => Math.max(0, -parseFloat(getComputedStyle(scene).marginTop) - screenH());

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

  const media = gsap.matchMedia();
  media.add("(prefers-reduced-motion: no-preference) and (min-width: 900px) and (min-height: 600px)", () => {
    const stage = scene.querySelector<HTMLElement>(".voy-stage");
    if (!stage) return;
    let active = true;
    let pinned = gsap.context(() => setupPinnedVoyage(scene));
    let timer = 0;
    const rebuild = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (!active) return;
        pinned.revert();
        pinned = gsap.context(() => setupPinnedVoyage(scene));
        ScrollTrigger.refresh();
      }, 150);
    };
    window.addEventListener("resize", rebuild);
    if (document.fonts.status !== "loaded") {
      document.fonts.ready.then(() => { if (active) rebuild(); });
    }
    return () => {
      active = false;
      window.clearTimeout(timer);
      window.removeEventListener("resize", rebuild);
      pinned.revert();
      // A breakpoint change must restore the entire static list.
      stage.querySelectorAll<HTMLElement>(".voy-text").forEach((text) => {
        ["transform", "translate", "rotate", "scale", "opacity", "visibility", "clip-path"].forEach((property) => text.style.removeProperty(property));
      });
    };
  });
  return () => media.revert();
}

/** Give each role enough page scroll to reveal its full text before it fades. */
function setupPinnedVoyage(scene: HTMLElement) {
  const pin = scene.querySelector<HTMLElement>(".voy-pin");
  const stage = scene.querySelector<HTMLElement>(".voy-stage");
  if (!pin || !stage) return;
  const steps = gsap.utils.toArray<HTMLElement>(".voy-step", stage);
  const texts = steps.map((step) => step.querySelector<HTMLElement>(".voy-text")!);
  const copies = steps.map((step) => step.querySelector<HTMLElement>(".voy-copy")!);
  const notches = gsap.utils.toArray<HTMLElement>(".voy-notch", stage);
  const fill = stage.querySelector<HTMLElement>(".voy-progress-fill");
  const overflow = texts.map((text, i) => Math.max(0, text.offsetHeight - copies[i].clientHeight));
  const starts: number[] = [];
  const tl = gsap.timeline({ defaults: { ease: "none" } });
  let cursor = 0;

  // Keep inactive PR links in the tab order so focusing one can reveal its role.
  texts.forEach((text, i) => gsap.set(text, { clipPath: "none", opacity: i === 0 ? 1 : 0, y: 0 }));
  texts.forEach((text, i) => {
    starts.push(cursor);
    const travel = overflow[i] / stage.clientHeight;
    if (travel > 0) tl.to(text, { y: -overflow[i], duration: travel }, cursor + 0.2);
    cursor += 0.65 + travel;
    if (i === texts.length - 1) return;
    tl.to(text, { opacity: 0, duration: LEAVE, ease: "power2.in" }, cursor);
    tl.fromTo(texts[i + 1], { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: ARRIVE, ease: "power2.out" }, cursor + LEAVE + GAP);
    cursor += SWAP;
  });
  tl.to({}, { duration: 0.01 }, cursor);
  const scrollLength = () => tl.duration() * stage.clientHeight;
  pin.style.setProperty("--voy-scroll", `${scrollLength()}px`);
  notches.forEach((notch, i) => gsap.set(notch, { top: `${starts[i] / tl.duration() * 100}%` }));
  if (fill) tl.fromTo(fill, { scaleY: 0 }, { scaleY: 1, duration: tl.duration() }, 0);

  let current = -1;
  const mark = (progress: number) => {
    const time = progress * tl.duration();
    const index = starts.reduce((selected, start, i) => time >= start - ARRIVE ? i : selected, 0);
    if (index === current) return;
    current = index;
    steps.forEach((step, i) => step.classList.toggle("is-active", i === index));
    notches.forEach((notch, i) => notch.classList.toggle("is-on", i <= index));
  };
  mark(0);
  const before = () => Math.max(0, pin.offsetHeight - stage.offsetHeight - scrollLength());
  const trigger = ScrollTrigger.create({
    trigger: pin,
    start: () => `top top-=${before()}`,
    end: "bottom bottom",
    scrub: 0.6,
    animation: tl,
    invalidateOnRefresh: true,
    onUpdate: (self) => mark(self.progress),
  });

  const onFocus = (event: FocusEvent) => {
    const target = event.target as HTMLElement;
    const index = steps.findIndex((step) => step.contains(target));
    if (index < 0) return;
    const bottom = target.getBoundingClientRect().bottom - texts[index].getBoundingClientRect().top;
    const reveal = Math.min(overflow[index], Math.max(0, bottom - copies[index].clientHeight + 24));
    const time = starts[index] + 0.2 + reveal / stage.clientHeight;
    window.scrollTo({ top: trigger.start + (trigger.end - trigger.start) * time / tl.duration(), behavior: "instant" });
  };
  stage.addEventListener("focusin", onFocus);
  return () => {
    stage.removeEventListener("focusin", onFocus);
    pin.style.removeProperty("--voy-scroll");
    steps.forEach((step) => step.classList.remove("is-active"));
    notches.forEach((notch) => notch.classList.remove("is-on"));
  };
}
