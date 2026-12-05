import { contact, profile, sections } from "@/content/profile";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Art } from "@/components/effects/Art";
import { MeanderWing } from "@/components/meander/Meander";
import { ArrowUpRight, DownloadIcon } from "@/components/ui/icons";
import { CtaLink } from "@/components/ui/CtaLink";
import { Sparkle } from "@/components/ui/Sparkle";
import { CopyEmail } from "./CopyEmail";
import { BookCall } from "./BookCall";

export function Wings() {
  const s = sections.contact;
  return (
    <section id={s.id} className="section wings" aria-labelledby={`${s.id}-title`}>
      <div className="sky sky-contact" aria-hidden="true" />
      <div className="wrap relative">
        <div className="wings-hermes" data-drift aria-hidden="true">
          <Art id="hermes" mode="dither" decorative />
        </div>
        <MeanderWing className="wings-wing" />
        <SectionHeader {...s} wordReveal />

        <div className="doors mt-16">
          <article className="door" aria-labelledby="door-hiring">
            <h3 id="door-hiring" className="t-display-sm">
              {contact.hiring.title}
            </h3>
            <p className="t-body mt-4 measure">{contact.hiring.body}</p>
            <div className="mt-8">
              <CtaLink href={profile.cv} download variant="primary" magnetic={false}>
                Download CV
                <DownloadIcon />
              </CtaLink>
            </div>
            <ul className="door-links mt-8">
              <li>
                <CopyEmail email={profile.email} />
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
            </ul>
            <p className="t-label text-meta mt-6">{contact.hiring.replyNote}</p>
          </article>

          <article className="door" aria-labelledby="door-project">
            <h3 id="door-project" className="t-display-sm">
              {contact.project.title}
            </h3>
            <p className="t-body mt-4 measure">{contact.project.body}</p>
            <ul className="mt-6 space-y-2">
              {contact.project.offers.map((o) => (
                <li key={o} className="flex items-center gap-3 t-body">
                  <Sparkle className="w-3 h-3 text-accent" />
                  {o}
                </li>
              ))}
            </ul>
            <p className="mt-8">
              <a className="link tap gap-1" href={profile.links.opti5} rel="noopener" target="_blank">
                Opti5 Labs <ArrowUpRight />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </p>
          </article>
        </div>

        <BookCall calLink={contact.calLink} fallbackHref={profile.links.cal} />
      </div>
    </section>
  );
}
