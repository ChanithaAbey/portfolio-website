import { contact, profile, sections } from "@/content/profile";
import { ArrowRight, ArrowUpRight, DownloadIcon } from "@/components/ui/icons";
import { BookCallButton } from "@/components/ui/BookCallButton";
import { LabelTab } from "@/components/poster/LabelTab";
import { Panorama } from "@/components/poster/Panorama";
import { Pedestal } from "@/components/poster/Pedestal";
import { ContactForm } from "./ContactForm";

/**
 * Contact: Hermes (BRIEF-v2 section 10.4), on the neutral ground under
 * Piranesi's Colosseum, built like the sections before it. The title top
 * left; Hermes (a marble head from a herm, The Met 255016) on an Ionic column
 * the full height of the right side, as Vulcan stands beside Skills. On the
 * left, under black label tabs, the two ways to write (personal, and Opti5
 * Labs) with their addresses, then the form on a white sheet. Along the foot,
 * the ways in: LinkedIn, GitHub, the CV, Opti5 Labs, and a call, which opens
 * the cal.com booking popup on top of the page. Nothing here moves.
 */
export function Wings() {
  const s = sections.contact;
  return (
    <section id={s.id} className="section wings" data-ground="neutral" aria-labelledby={`${s.id}-title`}>
      <Panorama art="colosseum-band" title="The Colosseum, after Piranesi" crop={0.5} />

      <div className="wings-body">
        <h2 id={`${s.id}-title`} className="t-display wings-title">
          {s.title}
        </h2>

        <div className="wings-hermes" aria-hidden="true">
          <Pedestal statue="hermes-herm" width={300} column={1.9} className="wings-pedestal" />
        </div>

        <div className="wings-doors">
          <div className="wings-door">
            <LabelTab as="h3">Personal</LabelTab>
            <a className="wings-door-main" href={`mailto:${contact.personal.email}`}>
              {contact.personal.email}
            </a>
            <a className="wings-door-line" href={contact.personal.phone.href}>
              {contact.personal.phone.label}
            </a>
          </div>
          <div className="wings-door">
            <LabelTab as="h3">Opti5 Labs</LabelTab>
            <a className="wings-door-main" href={`mailto:${contact.projects.email}`}>
              {contact.projects.email}
            </a>
            <a className="wings-door-line" href={contact.projects.site.href} rel="noopener" target="_blank">
              {contact.projects.site.label}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </div>

        <div className="wings-write">
          <LabelTab as="h3">Write to me</LabelTab>
          <div className="wings-sheet" data-paper>
            <ContactForm />
          </div>
        </div>

        <ul className="wings-links" aria-label="Elsewhere">
          <li>
            <a className="wings-link" href={profile.links.linkedin} rel="noopener" target="_blank">
              LinkedIn <ArrowUpRight className="wings-link-icon" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </li>
          <li>
            <a className="wings-link" href={profile.links.github} rel="noopener" target="_blank">
              GitHub <ArrowUpRight className="wings-link-icon" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </li>
          <li>
            <a className="wings-link" href={profile.cv} download>
              CV <DownloadIcon className="wings-link-icon" />
              <span className="sr-only">(PDF)</span>
            </a>
          </li>
          <li>
            <a className="wings-link" href={contact.projects.site.href} rel="noopener" target="_blank">
              Opti5 Labs <ArrowUpRight className="wings-link-icon" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </li>
          <li>
            <BookCallButton variant="plain" className="wings-link wings-link-call" testId="contact-book">
              Book a call <ArrowRight className="wings-link-icon" />
            </BookCallButton>
          </li>
        </ul>
      </div>
    </section>
  );
}
