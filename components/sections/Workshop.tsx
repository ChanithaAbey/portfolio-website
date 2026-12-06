import { projects, smallBuilds } from "@/content/projects";
import { sections } from "@/content/profile";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Art } from "@/components/effects/Art";
import { Spotlight } from "@/components/effects/Spotlight";
import { MeanderLabyrinth } from "@/components/meander/Meander";
import { ArrowRight, ArrowUpRight } from "@/components/ui/icons";
import { SlabLink } from "./SlabLink";
import { ProjectImage } from "./ProjectImage";

export function Workshop() {
  const s = sections.projects;
  return (
    <section id={s.id} className="section workshop" aria-labelledby={`${s.id}-title`}>
      <div className="workshop-forge" aria-hidden="true">
        <Art id="forge" mode="ink" decorative />
      </div>
      <MeanderLabyrinth className="workshop-labyrinth" />
      <div className="wrap relative">
        <SectionHeader id={s.id} title={s.title} />

        <ol className="slabs mt-16" data-slabs>
          {projects.map((p, i) => (
            <li key={p.slug} className="slab-item" data-slab style={{ "--i": i } as React.CSSProperties}>
              <Spotlight className="slab">
                <article className="slab-inner" aria-labelledby={`slab-${p.slug}`}>
                  <ProjectImage project={p} priority={false} />
                  <div className="slab-body">
                    <p className="t-label text-meta">{p.meta}</p>
                    <h3 id={`slab-${p.slug}`} className="t-display-sm mt-4">
                      {p.name}
                    </h3>
                    <p className="t-body mt-4 measure">{p.description}</p>
                    <p className="t-body font-medium mt-4 measure slab-result">{p.result}</p>
                    <ul className="flex flex-wrap gap-2 mt-5" aria-label="Stack">
                      {p.stack.map((t) => (
                        <li key={t} className="tag">
                          {t}
                        </li>
                      ))}
                    </ul>
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-7">
                      <SlabLink href={`/work/${p.slug}`} label={`Case study: ${p.name}`}>
                        Case study
                        <ArrowRight />
                      </SlabLink>
                      {p.links.map((l) => (
                        <a key={l.href} href={l.href} className="link tap gap-1" rel="noopener" target="_blank">
                          {l.label}
                          <ArrowUpRight />
                          <span className="sr-only">(opens in a new tab)</span>
                        </a>
                      ))}
                    </div>
                  </div>
                </article>
              </Spotlight>
            </li>
          ))}
        </ol>

        <div className="smaller mt-24">
          <h3 className="t-label text-meta">Smaller builds</h3>
          <ul className="mt-4 rule-t">
            {smallBuilds.map((b) => (
              <li key={b.name} className="small-row rule-b">
                <span className="t-h3 !text-[1.125rem]">{b.name}</span>
                <span className="t-small measure">{b.line}</span>
                <span className="flex flex-wrap gap-x-4 small-links">
                  {b.href ? (
                    <a href={b.href} className="link t-small tap gap-1" rel="noopener" target="_blank">
                      Code <ArrowUpRight />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  ) : null}
                  {b.links?.map((l) =>
                    l.href ? (
                      <a key={l.label} href={l.href} className="link t-small tap gap-1" rel="noopener" target="_blank">
                        {l.label} <ArrowUpRight />
                        <span className="sr-only">(opens in a new tab)</span>
                      </a>
                    ) : (
                      <span key={l.label} className="t-small text-meta tap">
                        {l.label}
                      </span>
                    ),
                  )}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
