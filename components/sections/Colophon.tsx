import { contact, navLinks, profile } from "@/content/profile";
import { allCredits } from "@/lib/assets";
import { Lockup } from "@/components/ui/Wordmark";
import { Art } from "@/components/effects/Art";
import { ArrowRight, GitHubIcon, LinkedInIcon, MailIcon, PinIcon } from "@/components/ui/icons";
import { ColomboClock } from "./ColomboClock";
import { TransitionLink } from "@/components/transitions/TransitionLink";
import { BookCallButton } from "@/components/ui/BookCallButton";

const BUILD = new Date();
const BUILD_DATE = BUILD.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

/**
 * The footer (BRIEF-v2 section 10.5, made calmer): a cobalt block with the
 * wordmark and the ways in, then an engraved landscape along the foot, printed
 * in cobalt on cream (pale on the night sky at night): the land and sea under
 * the hero's sky. The legal line links the privacy notice.
 *
 * The footer is one screen tall at most screen sizes (the landscape takes up
 * what the blue block leaves), so the page ends just as the blue reaches the
 * top of the screen. The dedication closes it, on a paper label over the land.
 *
 * Nothing here moves with the scroll.
 */
export function Colophon({ home = true }: { home?: boolean }) {
  const credits = allCredits();
  const images = credits.filter((c) => c.key !== "lyre-bed");
  const music = credits.find((c) => c.key === "lyre-bed");
  const anchor = (id: string) => (home ? `#${id}` : `/#${id}`);
  return (
    <footer className="colophon" data-ground="blue" aria-label="Colophon">
      <div className="wrap colophon-main">
        <div className="colophon-brand">
          <Lockup className="colophon-mark" />
          <ul className="colophon-facts">
            <li>
              <MailIcon />
              <a href={`mailto:${profile.email}`} className="colophon-link">
                {profile.email}
              </a>
            </li>
            <li>
              <PinIcon />
              <ColomboClock />
            </li>
          </ul>
          <ul className="colophon-social">
            <li>
              <a href={profile.links.linkedin} className="colophon-icon" rel="noopener" target="_blank">
                <LinkedInIcon className="w-5 h-5" />
                <span className="sr-only">LinkedIn (opens in a new tab)</span>
              </a>
            </li>
            <li>
              <a href={profile.links.github} className="colophon-icon" rel="noopener" target="_blank">
                <GitHubIcon className="w-5 h-5" />
                <span className="sr-only">GitHub (opens in a new tab)</span>
              </a>
            </li>
          </ul>
        </div>

        <nav className="colophon-cols" aria-label="Footer">
          <div className="colophon-col">
            <h2 className="colophon-head">Explore</h2>
            <ul>
              {navLinks.map((l) => (
                <li key={l.id}>
                  <TransitionLink href={anchor(l.id)} className="colophon-link">
                    {l.label}
                  </TransitionLink>
                </li>
              ))}
            </ul>
          </div>
          <div className="colophon-col">
            <h2 className="colophon-head">Elsewhere</h2>
            <ul>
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
                <TransitionLink href="/cv" className="colophon-link">
                  CV
                </TransitionLink>
              </li>
              <li>
                <a href={contact.projects.site.href} className="colophon-link" rel="noopener">
                  {contact.projects.site.label}
                </a>
              </li>
            </ul>
          </div>
          <div className="colophon-col">
            <h2 className="colophon-head">Write</h2>
            <ul>
              <li>
                <TransitionLink href={anchor("contact")} className="colophon-link">
                  Send a message
                </TransitionLink>
              </li>
              <li>
                <a href={`mailto:${contact.personal.email}`} className="colophon-link">
                  Personal email
                </a>
              </li>
              <li>
                <a href={`mailto:${contact.projects.email}`} className="colophon-link">
                  Projects email
                </a>
              </li>
            </ul>
          </div>
        </nav>

        <div className="colophon-call">
          <h2 className="colophon-head">Book a Call</h2>
          <p className="colophon-call-text">Thirty minutes, picked straight from the calendar.</p>
          <BookCallButton variant="plain" className="colophon-cta" testId="footer-book">
            <span>Open the calendar</span>
            <span className="colophon-cta-go" aria-hidden="true">
              <ArrowRight />
            </span>
          </BookCallButton>
        </div>
      </div>

      <div className="wrap colophon-legal">
        <p>
          © {BUILD.getFullYear()} {profile.name}
        </p>
        <nav className="colophon-legal-links" aria-label="Legal">
          <span>Built by Chanitha in Next.js</span>
          <span aria-hidden="true">|</span>
          <TransitionLink href="/privacy" className="colophon-link">
            Privacy notice
          </TransitionLink>
          <span aria-hidden="true">|</span>
          <details className="credits">
            <summary className="colophon-link">Image credits</summary>
            <div className="credits-panel">
              <p>Marble, engravings and clouds from public-domain museum collections.</p>
              {music ? (
                <p>
                  Music: {music.title}, {music.artist}. {music.licence}.
                </p>
              ) : null}
              {images.length ? (
                <ul>
                  {images.map((c) =>
                    c.source === "supplied" ? (
                      <li key={c.key}>
                        {c.title}, {c.licence}.
                      </li>
                    ) : (
                      <li key={c.key}>
                        <a className="colophon-link" href={c.url} rel="noopener">
                          {c.title}
                        </a>
                        {c.artist ? `, ${c.artist}` : ""}
                        {c.date ? `, ${c.date}` : ""}. {c.credit ? `${c.credit}. ` : ""}
                        {c.licence}.
                      </li>
                    ),
                  )}
                </ul>
              ) : null}
            </div>
          </details>
          <span aria-hidden="true">|</span>
          <span>Last updated {BUILD_DATE}</span>
        </nav>
      </div>

      <div className="colophon-foot">
        <div className="colophon-land" aria-hidden="true">
          <Art id="coastline" decorative className="colophon-land-art" />
        </div>
        <p className="colophon-dedication t-serif">
          This site is themed around Greek mythology, a childhood love that began with Rick Riordan&rsquo;s Percy Jackson books. It is
          dedicated to my late grandfather, who inspired my love of reading and problem solving.
          <span className="colophon-dedication-thanks">Thank You Seeya</span>
        </p>
      </div>
    </footer>
  );
}
