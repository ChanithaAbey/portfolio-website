import Image from "next/image";
import { otherProjects, projects, wallOf } from "@/content/projects";
import { sections } from "@/content/profile";
import { ArrowRight, ArrowUpRight } from "@/components/ui/icons";
import { meanderBorder } from "@/lib/meander";
import { CaseLink } from "./CaseLink";
import { ProjectsRise } from "./ProjectsRise";

/** Most tags a card shows; the case study lists the whole stack. */
const TAGS = 6;

/** The thin Greek key over every card but the first. */
function KeyRule() {
  const { d, width, height } = meanderBorder(24, 3, 1, 1);
  return (
    <svg className="plist-rule" viewBox={`0 0 ${width + 2} ${height + 2}`} aria-hidden="true" focusable="false">
      <path d={d} />
    </svg>
  );
}

/** An other project's tags, from its meta line: the stack, not the year or the role. */
const tagsOf = (meta?: string) => (meta ? meta.split(" · ").filter((t) => !/^\d{4}$/.test(t) && !/^team leader$/i.test(t)) : []);

function Tags({ tags }: { tags: string[] }) {
  if (!tags.length) return null;
  const shown = tags.slice(0, TAGS);
  const more = tags.length - shown.length;
  return (
    <ul className="plist-tags" aria-label="Stack">
      {shown.map((t) => (
        <li key={t} className="plist-tag">
          {t}
        </li>
      ))}
      {more > 0 ? (
        <li className="plist-tag plist-tag-more">
          +{more}
          <span className="sr-only"> more</span>
        </li>
      ) : null}
    </ul>
  );
}

function External({ href, label }: { href: string; label: string }) {
  return (
    <a href={href} className="link tap gap-1" rel="noopener" target="_blank">
      {label}
      <ArrowUpRight />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}

/**
 * Projects on phones (MOBILE_QUERY, lib/motion.ts): every project as a card in
 * one column, on Experience's neutral ground, in place of the labyrinth. Only
 * phones display it (sections.css, "Projects on phones"); there the labyrinth
 * is hidden and its scene never loads (LabyrinthStage.tsx). Anywhere else
 * this list is not displayed, and its lazy images are never fetched.
 */
export function ProjectsList() {
  const s = sections.projects;
  return (
    <div className="plist" data-ground="neutral">
      <h2 id={`${s.id}-list-title`} className="t-display plist-title">
        {s.title}
      </h2>
      <ol className="plist-cards">
        {projects.map((p, i) => {
          const img = wallOf(p)[0] ?? p.cover;
          return (
            <li key={p.slug} className="plist-card">
              {i > 0 ? <KeyRule /> : null}
              <article aria-labelledby={`plist-${p.slug}`}>
                <div className="plist-img">
                  <Image src={img.src} alt={img.alt} fill sizes="(max-width: 900px) calc(100vw - 40px), 1px" className="plist-photo" />
                </div>
                <h3 id={`plist-${p.slug}`} className="plist-name">
                  {p.name}
                </h3>
                <p className="plist-desc t-book">{p.description}</p>
                <Tags tags={p.stack} />
                <div className="plist-links">
                  <CaseLink href={`/work/${p.slug}`} label={`Case study: ${p.name}`}>
                    Case study
                    <ArrowRight />
                  </CaseLink>
                  {(p.cardLinks ?? p.links).map((l) => (
                    <External key={l.href} href={l.href} label={l.label} />
                  ))}
                </div>
              </article>
            </li>
          );
        })}
      </ol>

      <h3 className="t-display plist-others-title">Other projects</h3>
      <ul className="plist-cards plist-others">
        {otherProjects.map((b, i) => (
          <li key={b.name} className="plist-card plist-other" data-self={b.self ? "" : undefined}>
            {i > 0 ? <KeyRule /> : null}
            <article aria-labelledby={`plist-o${i}`}>
              <h4 id={`plist-o${i}`} className="plist-name">
                {b.name}
              </h4>
              <p className="plist-desc t-book">{b.line}</p>
              <Tags tags={tagsOf(b.meta)} />
              {b.href || b.links ? (
                <div className="plist-links">
                  {b.href ? <External href={b.href} label="Code" /> : null}
                  {b.links?.map((l) =>
                    l.href ? (
                      <External key={l.label} href={l.href} label={l.label} />
                    ) : (
                      <span key={l.label} className="plist-pending tap">
                        {l.label}
                      </span>
                    ),
                  )}
                </div>
              ) : null}
            </article>
          </li>
        ))}
      </ul>
      <ProjectsRise />
    </div>
  );
}
