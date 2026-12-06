/**
 * Contact: Hermes (BRIEF-v2 section 10.4) and the hand-over from Skills (4.1).
 *   - The fringe of feathers on top of the blue ground slides sideways as the
 *     boundary passes (a transform on a wide strip).
 *   - The forge's sparks rise across the boundary and turn into feathers:
 *     a CSS animation the compositor runs, started once when the boundary
 *     comes into view (scrubbing it cost frames).
 *   - Hermes crosses the scene on a diagonal, from low right to high left.
 *   - The drifting feathers (CSS animations) run only while the section is
 *     on screen.
 */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function setupContact(): () => void {
  const scene = document.querySelector<HTMLElement>(".wings");
  if (!scene) return () => {};

  const edge = scene.querySelector<HTMLElement>(".wings-edge");
  if (edge) {
    gsap.fromTo(
      edge,
      { x: 0 },
      {
        x: () => -(edge.offsetWidth - window.innerWidth),
        ease: "none",
        scrollTrigger: { trigger: scene, start: "top bottom", end: "top 20%", scrub: true, invalidateOnRefresh: true },
      },
    );
  }

  // The sparks wait (as embers) until the boundary is well into view.
  scene.classList.add("is-waiting");
  const spark = ScrollTrigger.create({
    trigger: scene,
    start: "top 78%",
    once: true,
    onEnter: () => scene.classList.replace("is-waiting", "is-handover"),
  });

  const hermes = scene.querySelector<HTMLElement>(".wings-hermes");
  const sky = scene.querySelector<HTMLElement>(".wings-sky");
  if (hermes && sky) {
    gsap.fromTo(
      hermes,
      { xPercent: 38, yPercent: 46, rotate: -26 },
      { xPercent: -30, yPercent: -22, rotate: -12, ease: "none", scrollTrigger: { trigger: sky, start: "top bottom", end: "bottom top", scrub: 0.6 } },
    );
  }

  const live = new IntersectionObserver(([e]) => scene.classList.toggle("is-live", e.isIntersecting), { rootMargin: "10% 0px" });
  live.observe(scene);
  return () => {
    spark.kill();
    live.disconnect();
    scene.classList.remove("is-live", "is-waiting", "is-handover");
  };
}
