import Image from "next/image";
import { education } from "@/content/education";
import { sections } from "@/content/profile";
import { Logo } from "@/components/poster/Logo";
import { ArrowUpRight } from "@/components/ui/icons";
import { SunRays } from "@/components/poster/SunRays";
import { MeanderBorder } from "@/components/meander/Meander";

export function Education() {
  return (
    <section id={sections.education.id} className="education" data-ground="neutral" aria-labelledby="education-title">
      <div className="wrap">
        <header className="education-head">
          <div className="education-heading">
            <h2 id="education-title" className="t-display">Education</h2>
          </div>
          <figure className="education-patron">
            <SunRays />
            <picture>
              <source media="(max-width: 600px)" srcSet="/images/art/clio-small.webp" />
              <Image unoptimized src="/images/art/clio.webp" alt="Marble statue of Clio holding a scroll" width={520} height={1042} />
            </picture>
            <figcaption className="t-mono">Clio <span>·</span> Muse of history</figcaption>
          </figure>
        </header>
        <ol className="education-list">
          {education.map((entry) => (
            <li key={entry.id} className="education-entry">
              <div className="education-logo">
                {entry.id === "westminster" ? (
                  <Image src="/images/logos/uow.jpg" width={575} height={200} sizes="116px" alt="University of Westminster" />
                ) : <Logo id={entry.id === "foundation" ? "iit" : "lyceum"} height={42} />}
              </div>
              <p className="education-dates t-mono">{entry.dates}</p>
              <h3>{entry.title}</h3>
              <p className="education-school">{entry.org}</p>
              <p className="education-details t-book">{entry.body}</p>
              {entry.letters && (
                <ul className="education-letters">
                  {entry.letters.map(({ href, label }) => (
                    <li key={href}>
                      <a className="link tap" href={href} target="_blank" rel="noopener">
                        {label} <ArrowUpRight /><span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>
        <MeanderBorder periods={100} className="education-meander" />
      </div>
    </section>
  );
}
