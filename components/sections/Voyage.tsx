import { fellowships, work, type Entry } from "@/content/experience";
import { leadership } from "@/content/leadership";
import { education } from "@/content/education";
import { sections } from "@/content/profile";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Art } from "@/components/effects/Art";
import { PhotoPlate } from "@/components/effects/PhotoPlate";
import { MeanderSpine } from "@/components/meander/Meander";
import { ArrowUpRight } from "@/components/ui/icons";
import { getPhoto } from "@/lib/photos";
import { ShowAll } from "./ShowAll";

const MAX_PHOTOS = 3;

function Port({ e, photoFig }: { e: Entry; photoFig?: string }) {
  const photo = photoFig ? getPhoto(e.photo) : null;
  return (
    <li className="port" data-reveal>
      <p className="t-label text-meta port-date">{e.dates}</p>
      <h4 className="t-h3 !text-[1.25rem]">
        {e.title}
        <span className="font-normal">, {e.org}</span>
        {e.place ? <span className="text-meta font-normal t-small"> · {e.place}</span> : null}
      </h4>
      {e.body ? <p className="t-small measure mt-2">{e.body}</p> : null}
      {e.bullets ? (
        <ul className="mt-2 space-y-1">
          {e.bullets.map((b) => (
            <li key={b.text} className="t-small measure">
              {b.text}{" "}
              {b.href ? (
                <a className="link" href={b.href} rel="noopener" target="_blank">
                  {b.linkLabel}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
      {e.link ? (
        <a className="link t-small tap gap-1" href={e.link.href} rel="noopener" target="_blank">
          {e.link.label} <ArrowUpRight />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      ) : null}
      {photo ? <PhotoPlate photo={photo} fig={photoFig!} className="port-photo mt-4" sizes="(min-width: 900px) 24rem, 90vw" /> : null}
    </li>
  );
}

export function Voyage() {
  const s = sections.experience;

  // At most three photos in the section, attached to their entries in order.
  let figN = 10;
  let used = 0;
  const figFor = (e: Entry) => {
    if (!e.photo || used >= MAX_PHOTOS || !getPhoto(e.photo)) return undefined;
    used++;
    return String(figN++);
  };
  const leadFigs = leadership.map(figFor);

  return (
    <section id={s.id} className="section voyage" aria-labelledby={`${s.id}-title`}>
      <div className="wrap">
        <SectionHeader {...s} />
        <div className="voyage-body mt-16">
          <div className="voyage-spine" aria-hidden="true">
            <MeanderSpine />
            <div className="voyage-ship" data-drift>
              <Art id="ship" mode="ink" decorative />
            </div>
          </div>

          <div className="voyage-groups">
            <section aria-labelledby="g-work">
              <h3 id="g-work" className="t-label text-meta group-label">Work</h3>
              <ol className="ports">
                {work.map((e) => (
                  <Port key={e.id} e={e} />
                ))}
              </ol>
            </section>

            <section aria-labelledby="g-fellow">
              <h3 id="g-fellow" className="t-label text-meta group-label">Fellowships</h3>
              <ol className="ports">
                {fellowships.map((e) => (
                  <Port key={e.id} e={e} />
                ))}
              </ol>
            </section>

            <section aria-labelledby="g-lead">
              <h3 id="g-lead" className="t-label text-meta group-label">Leadership</h3>
              <ShowAll total={leadership.length} visible={3}>
                <ol className="ports">
                  {leadership.map((e, i) => (
                    <Port key={e.id} e={e} photoFig={leadFigs[i]} />
                  ))}
                </ol>
              </ShowAll>
            </section>

            <section aria-labelledby="g-edu">
              <h3 id="g-edu" className="t-label text-meta group-label">Education</h3>
              <ol className="ports">
                {education.map((e) => (
                  <li key={e.id} className="port" data-reveal>
                    <p className="t-label text-meta port-date">{e.dates}</p>
                    <h4 className="t-h3 !text-[1.25rem]">
                      {e.title}
                      <span className="font-normal">, {e.org}</span>
                    </h4>
                    <p className="t-small measure mt-2">{e.body}</p>
                    {e.proof ? (
                      <p className="mt-2 flex flex-wrap gap-x-4">
                        {e.proof.map((d) => (
                          <a key={d.href} className="link t-small tap" href={d.href}>
                            {d.label}
                          </a>
                        ))}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ol>
            </section>
          </div>
        </div>
      </div>
    </section>
  );
}
