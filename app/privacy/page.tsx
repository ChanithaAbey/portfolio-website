import type { Metadata } from "next";
import Link from "next/link";
import { contact, profile } from "@/content/profile";
import { Colophon } from "@/components/sections/Colophon";
import { LOADED_KEY, SOUND_ASKED_KEY, SOUND_KEY, THEME_KEY } from "@/lib/theme";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Privacy notice",
  description: "How chanitha.com handles personal data: what the contact form sends, what the browser keeps, and your rights under the PDPA and the GDPR.",
  path: "/privacy",
});

/** Change this date whenever the notice changes. */
const UPDATED = "8 December 2026";

/**
 * The privacy notice, written for Sri Lanka's Personal Data Protection Act,
 * No. 9 of 2022, and the GDPR and UK GDPR for visitors they cover. It says
 * only what the site actually does (see components and app/actions/contact.ts).
 */
export default function PrivacyPage() {
  const email = contact.personal.email;
  return (
    <>
      <main id="main" className="legal">
        <article className="wrap legal-sheet">
          <header className="legal-head">
            <h1 className="t-display legal-title">Privacy notice</h1>
            <p className="legal-updated t-mono">Last updated {UPDATED}</p>
          </header>

          <nav className="legal-toc" aria-label="On this page">
            <ol>
              <li><a href="#who">Who is responsible</a></li>
              <li><a href="#collect">What this site collects, and why</a></li>
              <li><a href="#storage">Cookies and browser storage</a></li>
              <li><a href="#services">Services that process data</a></li>
              <li><a href="#keep">How long data is kept</a></li>
              <li><a href="#rights">Your rights</a></li>
              <li><a href="#other">Security, children and changes</a></li>
            </ol>
          </nav>

          <section id="who" aria-labelledby="who-h">
            <h2 id="who-h">1. Who is responsible</h2>
            <p>
              This site is run by {profile.name}, in {profile.location}, who decides how the personal data described here is used (the
              controller, under Sri Lanka&rsquo;s Personal Data Protection Act, No. 9 of 2022, the PDPA, and under the GDPR and UK GDPR where
              they apply).
            </p>
            <p>
              For anything about your data, write to <a className="link" href={`mailto:${email}?subject=Privacy%20request`}>{email}</a>.
            </p>
          </section>

          <section id="collect" aria-labelledby="collect-h">
            <h2 id="collect-h">2. What this site collects, and why</h2>
            <h3>The contact form</h3>
            <p>
              When you send the form, it sends your name, your email address, your phone number if you add one, the inbox you chose and your
              message. They are used only to read your message and reply to you. The legal basis is your consent, given when you send the
              form, and the legitimate interest in answering messages sent to me.
            </p>
            <p>
              The message is delivered by email to the inbox you chose ({contact.personal.email}, or {contact.projects.email} for Opti5 Labs).
              It is not stored on this website. If the email service is not available, your own mail app opens with the message filled in,
              and nothing is sent until you send it yourself.
            </p>
            <p>
              To stop spam, the server notes the IP address a message came from for ten minutes, in memory only, to limit how many messages
              can be sent in a short time. It is not written down or used for anything else.
            </p>
            <h3>Booking a call</h3>
            <p>
              &ldquo;Book a call&rdquo; opens a booking window from cal.com. Nothing loads from cal.com until you click it. The details you
              enter there are collected by cal.com to arrange the call, under{" "}
              <a className="link" href="https://cal.com/privacy" rel="noopener" target="_blank">
                cal.com&rsquo;s privacy policy
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              , and I receive them to hold the call.
            </p>
            <h3>Visits</h3>
            <p>
              The site counts visits with Vercel Web Analytics, which sets no cookies and does not identify you: it records the page, the
              referring site, the country and the kind of device and browser, and works with a short-lived anonymous hash rather than storing
              your IP address. The host, Vercel, also keeps brief technical logs (such as IP address and browser) to deliver the site and keep
              it secure.
            </p>
            <p>This site does not sell personal data, does not use it for advertising, and makes no automated decisions about you.</p>
          </section>

          <section id="storage" aria-labelledby="storage-h">
            <h2 id="storage-h">3. Cookies and browser storage</h2>
            <p>
              This site sets no cookies. It keeps a few settings in your own browser, so they are there next time. They are never sent
              anywhere, and you can clear them at any time in your browser&rsquo;s settings.
            </p>
            <div className="legal-table-wrap">
              <table className="legal-table">
                <thead>
                  <tr>
                    <th scope="col">Name</th>
                    <th scope="col">Where</th>
                    <th scope="col">What it remembers</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="t-mono">{THEME_KEY}</td>
                    <td>Local storage</td>
                    <td>Day or Night, if you chose one.</td>
                  </tr>
                  <tr>
                    <td className="t-mono">{SOUND_KEY}</td>
                    <td>Local storage</td>
                    <td>Whether you turned the sound on.</td>
                  </tr>
                  <tr>
                    <td className="t-mono">{SOUND_ASKED_KEY}</td>
                    <td>Local storage</td>
                    <td>That you have answered the sound question, so it is not asked again.</td>
                  </tr>
                  <tr>
                    <td className="t-mono">{LOADED_KEY}</td>
                    <td>Session storage</td>
                    <td>That the opening animation has played, until you close the tab.</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p>
              The cal.com booking window, once you open it, may set its own cookies, under cal.com&rsquo;s policy. Links to LinkedIn, GitHub and
              opti5labs.com take you to those sites, where their own policies apply.
            </p>
          </section>

          <section id="services" aria-labelledby="services-h">
            <h2 id="services-h">4. Services that process data</h2>
            <ul>
              <li>Vercel, which hosts the site and provides the visit counts.</li>
              <li>Resend, which delivers messages from the contact form by email.</li>
              <li>The email providers of the two inboxes, where messages are kept.</li>
              <li>cal.com, for bookings you make.</li>
            </ul>
            <p>
              Some of these services are based outside Sri Lanka, including in the United States, so your data may be processed there. They
              process it on my behalf or under their own terms, with the safeguards those terms describe.
            </p>
          </section>

          <section id="keep" aria-labelledby="keep-h">
            <h2 id="keep-h">5. How long data is kept</h2>
            <p>
              Messages and booking details are kept in my inbox and calendar for as long as the conversation needs them, and are deleted when
              you ask. The anti-spam note of your IP address is gone after ten minutes. The settings in your browser stay until you clear them.
            </p>
          </section>

          <section id="rights" aria-labelledby="rights-h">
            <h2 id="rights-h">6. Your rights</h2>
            <p>Under the PDPA, and the GDPR or UK GDPR where they apply, you can ask:</p>
            <ul>
              <li>for a copy of the personal data I hold about you;</li>
              <li>for it to be corrected or completed;</li>
              <li>for it to be deleted;</li>
              <li>to withdraw your consent, or object to its use, at any time;</li>
              <li>for it to be limited, or given to you in a form you can take elsewhere, where the law provides for it.</li>
            </ul>
            <p>
              Write to <a className="link" href={`mailto:${email}?subject=Privacy%20request`}>{email}</a>. I will reply within one month. If you
              are not satisfied, you can complain to the Data Protection Authority of Sri Lanka, or to the data protection authority where you
              live (in the UK, the Information Commissioner&rsquo;s Office).
            </p>
          </section>

          <section id="other" aria-labelledby="other-h">
            <h2 id="other-h">7. Security, children and changes</h2>
            <p>
              The site is served only over HTTPS, and messages reach only my own inboxes. The site is not meant for children under 16, and I do
              not knowingly collect their data. If this notice changes, the date at the top changes with it.
            </p>
            <p>
              <Link href="/#contact" className="link">
                Back to Contact
              </Link>
            </p>
          </section>
        </article>
      </main>
      <Colophon home={false} />
    </>
  );
}
