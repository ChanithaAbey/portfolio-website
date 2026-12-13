/**
 * Skills: Hephaestus (BRIEF-v2 section 10.3) and the bands (4.1).
 *   - Each engraved band (the one heading Skills, the one heading Contact)
 *     pans sideways as it passes, scrubbed to the scroll (transform only).
 *   - The forge's embers (CSS animations) run only while the scene is on
 *     screen.
 */
import gsap from "gsap";

export function setupSkills(): () => void {
  // Phones and tablets keep the bands still (sections.css): the pan cost more than the scroll could spare.
  const still = window.matchMedia("(max-width: 899px), (pointer: coarse)").matches;
  document.querySelectorAll<HTMLElement>(".panorama").forEach((band) => {
    if (still) return;
    const pan = band.querySelector<HTMLElement>(".panorama-pan");
    if (!pan) return;
    gsap.fromTo(
      pan,
      { x: 0 },
      {
        x: () => -(pan.offsetWidth - window.innerWidth),
        ease: "none",
        scrollTrigger: { trigger: band, start: "top bottom", end: "bottom top", scrub: 0.6, invalidateOnRefresh: true },
      },
    );
  });

  const scene = document.querySelector<HTMLElement>(".skills");
  if (!scene) return () => {};

  const live = new IntersectionObserver(([e]) => scene.classList.toggle("is-live", e.isIntersecting), { rootMargin: "10% 0px" });
  const forge = scene.querySelector(".skills-scene");
  if (forge) live.observe(forge);
  return () => {
    live.disconnect();
    scene.classList.remove("is-live");
  };
}
