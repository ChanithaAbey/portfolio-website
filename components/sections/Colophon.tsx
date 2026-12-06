import { navLinks, profile } from "@/content/profile";
import { allCredits } from "@/lib/assets";
import { Lockup } from "@/components/ui/Wordmark";
import type { CSSProperties } from "react";
import { Art } from "@/components/effects/Art";
import { SunRays } from "@/components/poster/SunRays";
import { Feather } from "@/components/poster/Feather";
import { ColomboClock } from "./ColomboClock";
import { TransitionLink } from "@/components/transitions/TransitionLink";

/** The feathers that trail Icarus: where each sits behind him, and how far it lags. */
const TRAIL = [
  { x: 64, y: -6, size: 24, turn: 30 },
  { x: 18, y: -22, size: 18, turn: -50 },
  { x: 82, y: -38, size: 20, turn: 70 },
  { x: 40, y: -58, size: 15, turn: -20 },
  { x: 70, y: -76, size: 13, turn: 110 },
];

const BUILD_DATE = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

/**
 * The footer: Icarus falling (BRIEF-v2 section 10.5). The cobalt block and the
 * big wordmark, now the sea at the foot of the final blue scene: a row of
 * wave crests rises over Contact as it comes in, an engraved sun burns in the
 * top corner, and Icarus (pale blue-white, after della Bella) falls from the
 * top past the wordmark into an engraved sea, turning, with loose feathers
 * trailing. As the scroll ends a ring spreads where he went in.
 *
 * The fall is scrubbed to the scroll by footer-motion.ts (home page only).
 * Without it (reduced motion, no JS, the other pages) he hangs still, mid-fall.
 */
export function Colophon({ home = true }: { home?: boolean }) {
  const credits = allCredits();
  const anchor = (id: string) => (home ? `#${id}` : `/#${id}`);
  return (
    <footer className="colophon" aria-label="Colophon">
      <div className="colophon-crest" aria-hidden="true" />
      <div className="colophon-sky" aria-hidden="true">
        <div className="colophon-sun">
          <SunRays />
        </div>
        <div className="icarus-fall">
          <div className="icarus-trail">
            {TRAIL.map((t, i) => (
              <span
                key={i}
                className="icarus-feather"
                style={{ "--x": `${t.x}%`, "--y": `${t.y}%`, "--size": `${t.size}px`, "--turn": `${t.turn}deg` } as CSSProperties}
              >
                <Feather />
              </span>
            ))}
          </div>
          <div className="icarus" data-lazy="" />
        </div>
      </div>

      <div className="wrap colophon-top">
        <nav aria-label="Footer">
          <ul className="colophon-links">
            {navLinks.map((l) => (
              <li key={l.id}>
                <a href={anchor(l.id)} className="colophon-link">
                  {l.label}
                </a>
              </li>
            ))}
            <li>
              <TransitionLink href="/cv" className="colophon-link">
                CV
              </TransitionLink>
            </li>
            <li>
              <a href={profile.links.linkedin} className="colophon-link" rel="noopener">
                LinkedIn
              </a>
            </li>
            <li>
              <a href={profile.links.github} className="colophon-link" rel="noopener">
                GitHub
              </a>
            </li>
            <li>
              <a href={anchor("book")} className="colophon-link">
                Book a Call
              </a>
            </li>
          </ul>
        </nav>
        <div className="colophon-contact">
          <a href={`mailto:${profile.email}`} className="colophon-link">
            {profile.email}
          </a>
          <ColomboClock />
        </div>
      </div>

      <div className="wrap colophon-lockup" aria-hidden="true">
        <Lockup className="colophon-mark" />
      </div>

      <div className="sea" aria-hidden="true">
        <div className="coast">
          <Art id="coastline" decorative className="coast-art" />
        </div>
        <div className="sea-water">
          <div className="sea-lines" />
          <svg className="splash" viewBox="-100 -20 200 40" focusable="false">
            <ellipse className="splash-ring" rx="34" ry="6" />
            <ellipse className="splash-ring" rx="62" ry="11" />
            <ellipse className="splash-ring" rx="94" ry="17" />
          </svg>
        </div>
      </div>

      <div className="wrap colophon-bottom t-label">
        <div>
          Built by Chanitha in Next.js · Marble, engravings and clouds from public-domain museum collections,{" "}
          <span className="whitespace-nowrap">see </span>
          <details className="credits inline">
            <summary className="colophon-link inline cursor-pointer">credits</summary>
            <div className="credits-panel">
              {credits.length ? (
                <ul className="space-y-2 normal-case tracking-normal">
                  {credits.map((c) => (
                    <li key={c.key}>
                      <a className="colophon-link" href={c.url} rel="noopener">
                        {c.title}
                      </a>
                      {c.artist ? `, ${c.artist}` : ""}
                      {c.date ? `, ${c.date}` : ""}. {c.credit ? `${c.credit}. ` : ""}{c.licence}.
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="normal-case tracking-normal">No museum images are in use yet.</p>
              )}
            </div>
          </details>{" "}
          · Last updated {BUILD_DATE}
        </div>
      </div>
    </footer>
  );
}
