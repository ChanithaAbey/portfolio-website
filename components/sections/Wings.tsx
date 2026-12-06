import { contact, profile, sections } from "@/content/profile";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ArrowUpRight } from "@/components/ui/icons";
import { CopyEmail } from "./CopyEmail";
import { BookCall } from "./BookCall";

export function Wings() {
  const s = sections.contact;
  return (
    <section id={s.id} className="section wings" aria-labelledby={`${s.id}-title`}>
      <div className="wrap relative">
        <SectionHeader id={s.id} title={s.title} />
        <div className="grid gap-10 mt-16 md:grid-cols-2">
          <div>
            <h3 className="t-label">{contact.personal.heading}</h3>
            <ul className="mt-4 space-y-2">
              <li>
                <CopyEmail email={contact.personal.email} />
              </li>
              <li>
                <a className="link tap gap-1" href={profile.links.linkedin} rel="noopener" target="_blank">
                  LinkedIn <ArrowUpRight />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
              <li>
                <a className="link tap gap-1" href={profile.links.github} rel="noopener" target="_blank">
                  GitHub <ArrowUpRight />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
              <li>
                <a className="link t-small" href={profile.cv} download>
                  Download CV (PDF)
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="t-label">{contact.projects.heading}</h3>
            <ul className="mt-4 space-y-2">
              <li>
                <CopyEmail email={contact.projects.email} />
              </li>
              <li>
                <a className="link tap gap-1" href={contact.projects.site.href} rel="noopener" target="_blank">
                  {contact.projects.site.label} <ArrowUpRight />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div id="book">
          <BookCall calLink={contact.calLink} fallbackHref={profile.links.cal} />
        </div>
      </div>
    </section>
  );
}
