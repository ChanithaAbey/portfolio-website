import { navLinks, profile } from "@/content/profile";
import { allCredits } from "@/lib/assets";
import { Lockup } from "@/components/ui/Wordmark";
import { Art } from "@/components/effects/Art";
import { ColomboClock } from "./ColomboClock";
import { TransitionLink } from "@/components/transitions/TransitionLink";

const BUILD_DATE = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

export function Colophon({ home = true }: { home?: boolean }) {
  const credits = allCredits();
  const anchor = (id: string) => (home ? `#${id}` : `/#${id}`);
  return (
    <footer className="colophon" aria-label="Colophon">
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
              <a href={profile.links.cal} className="colophon-link" rel="noopener">
                cal.com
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

      <div className="coast" aria-hidden="true">
        <Art id="coastline" mode="ink" decorative className="coast-art" />
        <div className="icarus">
          <Art id="icarus" mode="ink" decorative />
        </div>
      </div>

      <div className="wrap colophon-bottom t-label">
        <div>
          Built by Chanitha in Next.js · Marble and engravings courtesy of The Met and others,{" "}
          <span className="whitespace-nowrap">see </span>
          <details className="credits inline">
            <summary className="colophon-link inline cursor-pointer">credits</summary>
            <div className="credits-panel">
              {credits.length ? (
                <ul className="space-y-2 normal-case tracking-normal">
                  {credits.map((c) => (
                    <li key={c.key}>
                      <a className="colophon-link" href={c.objectURL} rel="noopener">
                        {c.title}
                      </a>
                      {c.artistDisplayName ? `, ${c.artistDisplayName}` : ""}
                      {c.objectDate ? `, ${c.objectDate}` : ""}. {c.creditLine}. {c.licence}.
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
