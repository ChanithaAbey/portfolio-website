import type { CSSProperties } from "react";
import { preload } from "react-dom";
import { heroLines, profile } from "@/content/profile";
import { Lockup } from "@/components/ui/Wordmark";
import { Art } from "@/components/effects/Art";
import { getArt } from "@/lib/assets";
import { ArrowDown, DownloadIcon } from "@/components/ui/icons";
import { CtaLink } from "@/components/ui/CtaLink";
import { HeroSky } from "@/components/hero/HeroSky";
import { Bird } from "@/components/hero/Bird";

/**
 * Hero: the open sky (BRIEF-v2 5).
 *
 * Layers, back to front. Each `.hero-layer` is moved by the scroll dive
 * (hero-motion.ts), its `.hero-depth` by the pointer (data-depth, in px), and
 * the art inside drifts on its own with CSS.
 *
 *   sky        CSS gradient, then the ShaderGradient canvas on first intent
 *   far        two cloud studies high up, 4 px
 *   temple     Piranesi's temple on its cliff, far off, 3 px
 *   birds      three gulls crossing, 8 px
 *   mid        two cloud studies at the sides, 10 px
 *   statue     Daedalus behind the name, 6 px
 *   near       two large cloud studies in the lower corners, 24 px
 *   ground     the engraved coast, below the frame until the dive
 *   veil       the cloud bank the dive ends in, matching About's ground
 *
 * Everything that matters (name, line, buttons) is plain server-rendered HTML,
 * visible and usable before any script. With JS and motion, the section is
 * 275svh tall and its stage sticks for the dive; otherwise it is one screen.
 */
type Depth = CSSProperties & { "--d"?: string };

const Layer = ({ name, depth, children }: { name: string; depth: number; children: React.ReactNode }) => (
  <div className={`hero-layer hero-${name}`} data-layer={name} aria-hidden="true">
    <div className="hero-depth" data-depth={depth}>
      {children}
    </div>
  </div>
);

export function Hero() {
  const statue = getArt("daedalus");
  // The statue is a CSS background, found late: hint it with the same 1x/2x
  // choice image-set() makes. Day is the default theme.
  if (statue)
    preload(`/${statue.day["1x"]}.avif`, {
      as: "image",
      fetchPriority: "high",
      type: "image/avif",
      imageSrcSet: `/${statue.day["1x"]}.avif 1x, /${statue.day["2x"]}.avif 2x`,
    });

  return (
    <section id="top" className="hero" aria-label="Introduction" data-hero>
      <div className="hero-stage">
        <div className="hero-layer hero-sky-layer" data-layer="sky" aria-hidden="true">
          <div className="hero-sky" />
          <HeroSky />
        </div>

        <Layer name="far" depth={4}>
          <Art id="cloud-b" decorative eager className="hero-cloud cloud-far-l" />
          <Art id="cloud-a" decorative eager className="hero-cloud cloud-far-r" />
        </Layer>

        <Layer name="temple" depth={3}>
          <Art id="temple-cliff" decorative eager className="hero-temple-art" />
        </Layer>

        <Layer name="birds" depth={8}>
          <Bird className="bird bird-1" />
          <Bird className="bird bird-2" />
          <Bird className="bird bird-3" />
        </Layer>

        <Layer name="mid" depth={10}>
          <Art id="cloud-a" decorative eager className="hero-cloud cloud-mid-l" />
          <Art id="cloud-b" decorative eager className="hero-cloud cloud-mid-r" />
        </Layer>

        <div className="hero-center">
          <div className="hero-name-wrap">
            <div className="hero-layer hero-statue-layer" data-layer="statue">
              <div className="hero-depth" data-depth={6}>
                <Art id="daedalus" eager className="hero-statue" />
              </div>
            </div>
            <Lockup as="h1" className="hero-name t-display" split />
          </div>

          <p className="sr-only">{heroLines.join(". ")}.</p>
          <p className="hero-line" aria-hidden="true" style={{ "--lines": heroLines.length } as Depth}>
            {heroLines.map((line, i) => (
              <span key={line} className="hero-line-item" style={{ "--i": i } as Depth}>
                {line}
              </span>
            ))}
          </p>

          <div className="hero-ctas">
            <CtaLink href={profile.cv} download variant="primary" testId="hero-cv">
              Download CV
              <DownloadIcon />
            </CtaLink>
            <CtaLink href="#book" variant="ghost" cursor="Book">
              Book a Call
              <ArrowDown />
            </CtaLink>
          </div>
        </div>

        <Layer name="near" depth={24}>
          <Art id="cloud-a" decorative eager className="hero-cloud cloud-near-l" />
          <Art id="cloud-b" decorative eager className="hero-cloud cloud-near-r" />
        </Layer>

        <div className="hero-layer hero-ground" data-layer="ground" aria-hidden="true">
          <Art id="coastline" decorative className="hero-coast" />
        </div>

        <div className="hero-layer hero-veil" data-layer="veil" aria-hidden="true">
          <Art id="cloud-b" decorative eager className="hero-cloud veil-cloud-l" />
          <Art id="cloud-a" decorative eager className="hero-cloud veil-cloud-r" />
        </div>

        <div className="hero-cue" aria-hidden="true">
          <span>Scroll</span>
          <span className="hero-cue-line" />
        </div>
      </div>
    </section>
  );
}
