/**
 * Skills: Hephaestus (BRIEF-v2 section 10.3) and the band before it (4.1).
 *   - The engraved panorama between Experience and Skills pans sideways as
 *     it passes, scrubbed to the scroll (transform only).
 *   - The forge's embers (CSS animations) run only while the scene is on
 *     screen.
 */
import gsap from "gsap";

export function setupSkills(): () => void {
  const scene = document.querySelector<HTMLElement>(".skills");
  if (!scene) return () => {};

  const band = scene.querySelector<HTMLElement>(".panorama");
  const pan = scene.querySelector<HTMLElement>(".panorama-pan");
  if (band && pan) {
    gsap.fromTo(
      pan,
      { x: 0 },
      {
        x: () => -(pan.offsetWidth - window.innerWidth),
        ease: "none",
        scrollTrigger: { trigger: band, start: "top bottom", end: "bottom top", scrub: 0.6, invalidateOnRefresh: true },
      },
    );
  }

  const live = new IntersectionObserver(([e]) => scene.classList.toggle("is-live", e.isIntersecting), { rootMargin: "10% 0px" });
  const forge = scene.querySelector(".skills-scene");
  if (forge) live.observe(forge);
  return () => {
    live.disconnect();
    scene.classList.remove("is-live");
  };
}
