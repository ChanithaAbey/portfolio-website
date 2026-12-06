import { preload } from "react-dom";
import { heroLines, profile } from "@/content/profile";
import { Lockup } from "@/components/ui/Wordmark";
import { Art } from "@/components/effects/Art";
import { getArt } from "@/lib/assets";
import { ArrowDown, DownloadIcon } from "@/components/ui/icons";
import { CtaLink } from "@/components/ui/CtaLink";

export function Hero() {
  const statue = getArt("daedalus");
  if (statue) preload(`/${statue.day["2x"]}.avif`, { as: "image", fetchPriority: "high", type: "image/avif" });

  return (
    <section id="top" className="hero" aria-label="Introduction">
      {/* 1. Grainy sky (0.85x) */}
      <div className="sky" data-parallax="0.85" aria-hidden="true" />
      {/* 2. Engraved temple and clouds (0.9x) */}
      <div className="hero-engraving" data-parallax="0.9" aria-hidden="true">
        <Art id="temple-cliff" decorative eager className="hero-temple" />
      </div>

      <div className="wrap hero-stage">
        {/* 3. The lockup (1.0x). LCP element: text, not an image. */}
        <Lockup as="h1" className="hero-lockup t-wordmark" split />
        {/* 4. The statue in front of the lower half of the letters (1.1x) */}
        <div className="hero-statue" data-parallax="1.1">
          <Art id="daedalus" eager className="statue-art" />
        </div>
      </div>

      <div className="wrap hero-foot">
        <div className="hero-text">
          <p className="hero-line t-small">{heroLines[0]}</p>
          <div className="hero-ctas mt-8">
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
      </div>
    </section>
  );
}
