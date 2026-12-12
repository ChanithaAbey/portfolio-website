import type { CSSProperties } from "react";
import { heroLines, profile } from "@/content/profile";
import { Lockup } from "@/components/ui/Wordmark";
import { Art } from "@/components/effects/Art";
import { ArrowUpRight, DownloadIcon } from "@/components/ui/icons";
import { getArt } from "@/lib/assets";
import { CtaLink } from "@/components/ui/CtaLink";
import { Bird } from "@/components/hero/Bird";

/**
 * Hero: the open sky (BRIEF-v2 5).
 *
 * Layers, back to front. Each `.hero-layer` is moved by the scroll dive
 * (hero-motion.ts), its `.hero-depth` by the pointer (data-depth, in px), and
 * the art inside drifts on its own with CSS.
 *
 *   sky        a fixed CSS gradient (BRIEF-v2.1 1.6): no shader, no moving colour
 *   far        two painted cloud studies high up, 4 px
 *   birds      three gulls crossing, 8 px
 *   mid        two cloud studies at the sides, 10 px
 *   bank 1     the back of the low cloud bank, 12 px
 *   ground     the engraved Daedalus and Icarus scene: its top quarter peeks
 *              up at rest, and the dive raises the rest, 14 px
 *   bank 2, 3  the middle and front of the bank (18, 28 px), softening the
 *              engraving's foot. All three banks are procedural.
 *   veil       the cloud bank the dive ends in, matching About's ground
 *   columns    two marble columns at the edges, the nearest layer (3 px): the
 *              visitor looks out from a temple portico. The dive walks past them.
 *
 * Everything that matters (name, line, buttons) is plain server-rendered HTML,
 * visible and usable before any script. With JS and motion, the section is
 * 275svh tall and its stage sticks for the dive; otherwise it is one screen.
 */
type Depth = CSSProperties & Record<`--${string}`, string | number>;

const Layer = ({ name, depth, children }: { name: string; depth: number; children: React.ReactNode }) => (
  <div className={`hero-layer hero-${name}`} data-layer={name} aria-hidden="true">
    <div className="hero-depth" data-depth={depth}>
      {children}
    </div>
  </div>
);

/** One procedural cloud bank (scripts/make-textures.ts), Day and Night art set in hero.css. */
const Bank = ({ n, depth }: { n: 1 | 2 | 3; depth: number }) => (
  <Layer name={`bank hero-bank-${n}`} depth={depth}>
    <div className="bank-art" />
  </Layer>
);

/** One portico column: the Met's fluted marble column, mirrored on the right. */
const Column = ({ side }: { side: "l" | "r" }) => (
  <div className={`hero-col hero-col-${side}`}>
    <div className="hero-depth" data-depth={3}>
      <Art id="column" decorative eager className="hero-col-art" />
    </div>
  </div>
);

export function Hero() {
  const col = getArt("column");
  return (
    <section id="top" className="hero" aria-label="Introduction" data-hero>
      <div className="hero-veil-marker" aria-hidden="true" />
      <div className="hero-stage">
        <div className="hero-layer hero-sky-layer" data-layer="sky" aria-hidden="true">
          <div className="hero-sky" />
        </div>

        <Layer name="far" depth={4}>
          <Art id="cloud-b" decorative eager className="hero-cloud cloud-far-l" />
          <Art id="cloud-a" decorative eager className="hero-cloud cloud-far-r" />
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
          <Lockup as="h1" className="hero-name t-display" split />

          <p className="sr-only">{heroLines.join(". ")}.</p>
          <p className="hero-line" aria-hidden="true" style={{ "--lines": heroLines.length } as Depth}>
            {heroLines.map((line, i) => (
              <span key={line} className="hero-line-item" style={{ "--i": i } as Depth}>
                {line}
              </span>
            ))}
          </p>

          <div className="hero-ctas">
            <CtaLink href={profile.cv} download testId="hero-cv">
              Download CV
              <DownloadIcon />
            </CtaLink>
            <CtaLink href={profile.links.linkedin} external variant="ghost" testId="hero-linkedin">
              View LinkedIn
              <ArrowUpRight />
            </CtaLink>
          </div>
        </div>

        <Bank n={1} depth={12} />

        <div className="hero-layer hero-ground" data-layer="ground" aria-hidden="true">
          <div className="hero-depth" data-depth={14}>
            <Art id="coastline" decorative eager className="hero-coast" />
          </div>
        </div>

        <Bank n={2} depth={18} />
        <Bank n={3} depth={28} />

        <div className="hero-layer hero-veil" data-layer="veil" aria-hidden="true">
          <div className="bank-art" />
        </div>

        {col ? (
          <div className="hero-layer hero-cols" data-layer="columns" aria-hidden="true" style={{ "--col-ratio": col.width / col.height } as Depth}>
            <Column side="l" />
            <Column side="r" />
          </div>
        ) : null}

        <div className="hero-cue" aria-hidden="true">
          <span>Scroll</span>
          <span className="hero-cue-line" />
        </div>
      </div>
    </section>
  );
}
