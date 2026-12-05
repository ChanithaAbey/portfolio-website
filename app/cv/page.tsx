import type { Metadata } from "next";
import { cvSummary, profile, proofDocs } from "@/content/profile";
import { feats, featsAlso } from "@/content/feats";
import { projects, smallBuilds } from "@/content/projects";
import { fellowships, work } from "@/content/experience";
import { leadership } from "@/content/leadership";
import { education } from "@/content/education";
import { skills } from "@/content/skills";
import { certifications, memberships } from "@/content/certifications";
import { Lockup } from "@/components/ui/Wordmark";
import { DownloadIcon } from "@/components/ui/icons";
import { PrintButton } from "@/components/ui/PrintButton";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "CV",
  description:
    "Recruiter view: Chanitha Abeygunawardena's experience, projects, leadership, education and skills on one printable page.",
  path: "/cv",
});

const strip = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

export default function CvPage() {
  const ownSkills = skills.filter((s) => s.label !== "Certified");
  return (
    <main id="main" className="cv">
      <div className="wrap">
        <article className="cv-sheet">
          <div className="no-print flex flex-wrap gap-3 mb-10">
            <PrintButton />
            <a href={profile.cv} download className="btn btn-primary" data-testid="cv-download">
              Download CV (PDF)
              <DownloadIcon />
            </a>
          </div>

          <header>
            <h1>
              <Lockup className="text-[clamp(3rem,9vw,5.5rem)] leading-[0.9]" />
            </h1>
            <p className="t-serif text-2xl mt-4">{profile.tagline}</p>
            <p className="t-body measure mt-6">{cvSummary}</p>
            <ul className="cv-contact flex flex-wrap gap-x-6 gap-y-2 mt-6 t-small" aria-label="Contact">
              <li>
                <a className="link" href={`mailto:${profile.email}`}>
                  {profile.email}
                </a>
              </li>
              <li>
                <a className="link" href={profile.links.linkedin}>
                  {strip(profile.links.linkedin)}
                </a>
              </li>
              <li>
                <a className="link" href={profile.links.github}>
                  {strip(profile.links.github)}
                </a>
              </li>
              <li>
                <a className="link" href={profile.links.cal}>
                  {strip(profile.links.cal)}
                </a>
              </li>
              <li className="text-meta">{profile.location}</li>
            </ul>
          </header>

          <section aria-labelledby="cv-highlights">
            <h2 id="cv-highlights">Highlights</h2>
            <ul className="cv-list t-body">
              {feats.map((f) => (
                <li key={f.id}>{f.cvLine}</li>
              ))}
              <li>
                Dean&apos;s List, School of Computing (2025/26){" "}
                <a className="link t-small" href={proofDocs.deansList.href} data-print-url="chanitha.com/docs/deans-list.pdf">
                  proof
                </a>
                ; IIT Achiever&apos;s Award Scholarship{" "}
                <a className="link t-small" href={proofDocs.scholarship.href} data-print-url="chanitha.com/docs/scholarship-letter.pdf">
                  proof
                </a>
                .
              </li>
            </ul>
            <p className="sr-only">{featsAlso.text}</p>
          </section>

          <section aria-labelledby="cv-experience">
            <h2 id="cv-experience">Experience</h2>
            {work.map((e) => (
              <div key={e.id} className="cv-entry">
                <div className="cv-row">
                  <h3 className="font-medium">
                    {e.title}, {e.org}
                    {e.place ? <span className="text-meta font-normal"> · {e.place}</span> : null}
                  </h3>
                  <span className="cv-date">{e.dates}</span>
                </div>
                {e.body ? <p className="t-small mt-1 measure">{e.body}</p> : null}
                {e.bullets ? (
                  <ul className="cv-list t-small mt-1">
                    {e.bullets.map((b) => (
                      <li key={b.text}>
                        {b.text}{" "}
                        {b.href ? (
                          <a className="link" href={b.href}>
                            {b.linkLabel}
                          </a>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ))}
            {fellowships.map((e) => (
              <div key={e.id} className="cv-entry">
                <div className="cv-row">
                  <h3 className="font-medium">
                    {e.title}, {e.org}
                  </h3>
                  <span className="cv-date">{e.dates}</span>
                </div>
              </div>
            ))}
          </section>

          <section aria-labelledby="cv-projects">
            <h2 id="cv-projects">Projects</h2>
            {projects.map((p) => (
              <div key={p.slug} className="cv-entry">
                <div className="cv-row">
                  <h3 className="font-medium">
                    {p.name} <span className="text-meta font-normal">· {p.role}, {p.team}</span>
                  </h3>
                  <span className="cv-date">{p.dates}</span>
                </div>
                <p className="t-small mt-1 measure">{p.cvLine}</p>
                <p className="t-small mt-1 flex flex-wrap gap-x-4">
                  <a className="link" href={`/work/${p.slug}`} data-print-url={`chanitha.com/work/${p.slug}`}>
                    Case study
                  </a>
                  {p.links.map((l) => (
                    <a key={l.href} className="link" href={l.href}>
                      {l.label}
                    </a>
                  ))}
                </p>
              </div>
            ))}
            {smallBuilds.map((b) => (
              <div key={b.name} className="cv-entry">
                <h3 className="font-medium">{b.name}</h3>
                <p className="t-small mt-1 measure">
                  {b.line}{" "}
                  {b.href ? (
                    <a className="link" href={b.href}>
                      Code
                    </a>
                  ) : null}
                </p>
              </div>
            ))}
          </section>

          <section aria-labelledby="cv-leadership">
            <h2 id="cv-leadership">Leadership</h2>
            {leadership.map((e) => (
              <div key={e.id} className="cv-entry">
                <div className="cv-row">
                  <h3 className="font-medium">
                    {e.title}, {e.org}
                  </h3>
                  <span className="cv-date">{e.dates}</span>
                </div>
                {e.body ? <p className="t-small mt-1 measure">{e.body}</p> : null}
              </div>
            ))}
          </section>

          <section aria-labelledby="cv-education">
            <h2 id="cv-education">Education</h2>
            {education.map((e) => (
              <div key={e.id} className="cv-entry">
                <div className="cv-row">
                  <h3 className="font-medium">
                    {e.title} <span className="text-meta font-normal">· {e.org}</span>
                  </h3>
                  <span className="cv-date">{e.dates}</span>
                </div>
                <p className="t-small mt-1 measure">{e.body}</p>
                {e.proof ? (
                  <p className="t-small mt-1 flex flex-wrap gap-x-4">
                    {e.proof.map((d) => (
                      <a key={d.href} className="link" href={d.href} data-print-url={`chanitha.com${d.href}`}>
                        {d.label}
                      </a>
                    ))}
                  </p>
                ) : null}
              </div>
            ))}
          </section>

          <section aria-labelledby="cv-skills">
            <h2 id="cv-skills">Skills</h2>
            <dl className="grid gap-y-2 t-small">
              {ownSkills.map((s) => (
                <div key={s.label} className="grid sm:grid-cols-[10rem_1fr] gap-x-4 break-inside-avoid">
                  <dt className="t-label text-meta pt-0.5">{s.label}</dt>
                  <dd>{s.items.join(", ")}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section aria-labelledby="cv-certs" className="cv-certs">
            <h2 id="cv-certs">Certifications and memberships</h2>
            <ul className="cv-list t-small">
              {certifications.map((c) => (
                <li key={c.name}>
                  {c.name} ({c.year})
                </li>
              ))}
            </ul>
            <ul className="cv-list t-small mt-2">
              {memberships.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </section>
        </article>
      </div>
    </main>
  );
}
