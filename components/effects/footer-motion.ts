/**
 * The footer: Icarus falling (BRIEF-v2 section 10.5) and the sea rising over
 * Contact (4.1). All scrubbed to the scroll, transforms and opacity only:
 *   - the wave crests on the footer's top edge rise as it comes in;
 *   - the sun's rays turn slowly;
 *   - Icarus falls from the top of the footer past the wordmark into the sea,
 *     faster as he goes, turning; his loose feathers lag behind and drift;
 *   - as the scroll ends, rings spread on the water where he went in.
 */
import gsap from "gsap";

export function setupFooter(): () => void {
  const foot = document.querySelector<HTMLElement>(".colophon");
  if (!foot) return () => {};

  const crest = foot.querySelector<HTMLElement>(".colophon-crest");
  if (crest) {
    gsap.fromTo(crest, { scaleY: 0.2 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: foot, start: "top bottom", end: "top 55%", scrub: 0.4 } });
  }

  const sun = foot.querySelector<SVGElement>(".colophon-sun .sun");
  if (sun) {
    gsap.fromTo(sun, { rotate: -25 }, { rotate: 35, ease: "none", scrollTrigger: { trigger: foot, start: "top bottom", end: "bottom bottom", scrub: true } });
  }

  const fall = foot.querySelector<HTMLElement>(".icarus-fall");
  const water = foot.querySelector<HTMLElement>(".sea-water");
  if (fall && water) {
    // From just under the crests to half under the waterline, in the footer's own coordinates.
    const top = () => foot.getBoundingClientRect().top;
    const from = () => foot.offsetHeight * 0.015 - fall.offsetTop;
    const to = () => water.getBoundingClientRect().top - top() - fall.offsetTop - fall.offsetHeight * 0.45;
    const span = { trigger: foot, start: "top 45%", end: "bottom bottom", scrub: 0.4, invalidateOnRefresh: true } as const;
    gsap.fromTo(fall, { y: from, rotate: -18 }, { y: to, rotate: 38, ease: "power2.in", scrollTrigger: span });

    gsap.utils.toArray<HTMLElement>(".icarus-feather", fall).forEach((f, i) => {
      const turn = parseFloat(getComputedStyle(f).getPropertyValue("--turn")) || 0;
      gsap.fromTo(
        f,
        { y: 0, x: 0, rotate: turn },
        { y: -(70 + i * 60), x: (i % 2 ? -1 : 1) * (18 + i * 8), rotate: turn + (i % 2 ? -1 : 1) * 140, ease: "power1.in", scrollTrigger: span },
      );
    });
  }

  const splash = foot.querySelector<SVGElement>(".splash");
  if (splash) {
    const tl = gsap.timeline({ scrollTrigger: { trigger: foot, start: "bottom bottom+=160", end: "bottom bottom", scrub: 0.3 } });
    tl.fromTo(splash, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: "none" }, 0);
    tl.fromTo(splash.querySelectorAll(".splash-ring"), { scale: 0.2 }, { scale: 1, duration: 1, ease: "power2.out", stagger: 0.12 }, 0);
  }

  return () => {};
}
