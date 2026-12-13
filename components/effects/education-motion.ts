/**
 * Education: Hestia. The blue arch over the section lifts from a low curve
 * to its full height as the section arrives, scrubbed to the scroll
 * (transform only).
 */
import gsap from "gsap";

export function setupEducation(): () => void {
  const scene = document.querySelector<HTMLElement>(".education");
  const arch = scene?.querySelector<HTMLElement>(".edu-arch");
  if (!scene || !arch) return () => {};

  const tween = gsap.fromTo(arch, { "--arch-sy": 0.3 }, { "--arch-sy": 1, ease: "none", scrollTrigger: { trigger: scene, start: "top bottom", end: "top 40%", scrub: true } });
  return () => {
    tween.scrollTrigger?.kill();
    tween.kill();
  };
}
