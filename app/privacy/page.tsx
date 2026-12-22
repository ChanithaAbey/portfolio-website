import type { Metadata } from "next";
import { TransitionLink } from "@/components/transitions/TransitionLink";
import { contact, profile } from "@/content/profile";
import { privacyUpdated } from "@/content/privacy";
import { Colophon } from "@/components/sections/Colophon";
import { LOADED_KEY, SOUND_ASKED_KEY, SOUND_KEY, THEME_KEY } from "@/lib/theme";
import { pageMetadata, webPageGraph } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";

export const metadata: Metadata = pageMetadata({
  title: "Privacy notice",
  description: "How chanitha.com handles personal data, and your rights under the PDPA, the GDPR and the UK GDPR.",
  path: "/privacy",
});

const UPDATED = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" }).format(new Date(privacyUpdated));

const SECTIONS = [
  ["who", "Who is responsible"],
  ["collect", "What is collected"],
  ["use", "How it is used, and on what basis"],
  ["storage", "Cookies and browser storage"],
  ["share", "Sharing and international transfers"],
  ["keep", "Retention"],
  ["security", "Security"],
  ["rights", "Your rights"],
  ["other", "Other sites, children and changes"],
] as const;

/**
 * The privacy notice, written for Sri Lanka's Personal Data Protection Act,
 * No. 9 of 2022 (the PDPA), and the GDPR and UK GDPR for visitors they cover.
 * It describes only what the site actually does (see app/actions/contact.ts,
 * app/api/ask/route.ts, lib/theme.ts and app/layout.tsx), and commits to nothing beyond the law.
 */
export default function PrivacyPage() {
  const email = contact.personal.email;
  const mail = (
    <a className="link" href={`mailto:${email}?subject=Privacy%20request`}>
      {email}
    </a>
  );
  const h = (i: number) => (
    <h2 id={`${SECTIONS[i][0]}-h`}>
      {i + 1}. {SECTIONS[i][1]}
    </h2>
  );
  return (
    <>
      <main id="main" className="legal">
        <JsonLd data={webPageGraph("Privacy notice", "/privacy")} />
        <article className="wrap legal-sheet">
          <header className="legal-head">
            <h1 className="t-display legal-title">Privacy notice</h1>
            <p className="legal-updated t-mono">Last updated {UPDATED}</p>
          </header>

          <p className="legal-lead">
            This notice explains how personal data is handled on chanitha.com (the &ldquo;site&rdquo;). In short: the site sets no
            cookies, collects only what you choose to send, does not sell or share data for advertising, and keeps it only as long as
            needed.
          </p>

          <nav className="legal-toc" aria-label="On this page">
            <ol>
              {SECTIONS.map(([id, title]) => (
                <li key={id}>
                  <a href={`#${id}`}>{title}</a>
                </li>
              ))}
            </ol>
          </nav>

          <section id="who" aria-labelledby="who-h">
            {h(0)}
            <p>
              The site is operated by {profile.name} (&ldquo;I&rdquo;, &ldquo;me&rdquo;), {profile.location}, who is the controller of the
              personal data described here under the PDPA and, where they apply, the GDPR and UK GDPR. Questions and requests about your data
              can be sent to {mail}.
            </p>
          </section>

          <section id="collect" aria-labelledby="collect-h">
            {h(1)}
            <ul>
              <li>
                <strong>Messages you send.</strong> Through the contact form: your name, email address, phone number (optional), the inbox you
                choose and your message.
              </li>
              <li>
                <strong>Bookings.</strong> If you book a call, the details you enter in the cal.com window.
              </li>
              <li>
                <strong>Questions to the chat.</strong> What you type into &ldquo;Ask the Oracle&rdquo;, with the last few messages of that
                conversation so a follow-up makes sense. An AI model writes the answers, and they can be wrong. The site keeps no copy: the
                conversation stays in your browser tab until you reload or close it.
              </li>
              <li>
                <strong>Technical data.</strong> Aggregate visit statistics from Vercel Web Analytics (page, referrer, country, device and
                browser type; no cookies, no IP address stored), and the short-lived server logs the host keeps to deliver and secure the site.
              </li>
              <li>
                <strong>Anti-abuse data.</strong> The IP address a message is sent from, held in server memory for up to ten minutes to limit
                repeated submissions, and not recorded anywhere. The chat counts questions by IP address in the same way, for one minute.
              </li>
            </ul>
            <p>Please do not send sensitive information (such as health, financial or identity document details) through the form or the chat.</p>
          </section>

          <section id="use" aria-labelledby="use-h">
            {h(2)}
            <ul>
              <li>To read and reply to your message or booking: my legitimate interest in answering enquiries you start, or steps taken at
                your request.</li>
              <li>To answer your questions in the chat: my legitimate interest in answering enquiries you start.</li>
              <li>To keep the site secure and prevent spam and abuse: my legitimate interest in protecting the site.</li>
              <li>To understand overall use of the site, without identifying you: my legitimate interest in improving it.</li>
              <li>Where required, to comply with the law or to establish, exercise or defend legal claims.</li>
            </ul>
            <p>Personal data is not sold, not used for advertising, and not used for automated decisions about you.</p>
          </section>

          <section id="storage" aria-labelledby="storage-h">
            {h(3)}
            <p>
              The site sets no cookies. It saves a few preferences in your own browser, which are never sent to me and can be cleared at any
              time in your browser settings:
            </p>
            <div className="legal-table-wrap">
              <table className="legal-table">
                <thead>
                  <tr>
                    <th scope="col">Name</th>
                    <th scope="col">Type</th>
                    <th scope="col">Purpose</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="t-mono">{THEME_KEY}</td>
                    <td>Local storage</td>
                    <td>Your Day or Night choice.</td>
                  </tr>
                  <tr>
                    <td className="t-mono">{SOUND_KEY}</td>
                    <td>Local storage</td>
                    <td>Whether sound is on.</td>
                  </tr>
                  <tr>
                    <td className="t-mono">{SOUND_ASKED_KEY}</td>
                    <td>Local storage</td>
                    <td>That the sound prompt has been answered.</td>
                  </tr>
                  <tr>
                    <td className="t-mono">{LOADED_KEY}</td>
                    <td>Session storage</td>
                    <td>That the opening animation has played, until the tab is closed.</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p>The cal.com window loads only when you open it, and may then set its own cookies under cal.com&rsquo;s policy.</p>
          </section>

          <section id="share" aria-labelledby="share-h">
            {h(4)}
            <p>
              Personal data is shared only with the service providers that run the site: Vercel (hosting and analytics), Resend (delivery of
              form messages), Cloudflare (which runs the chat&rsquo;s AI model, and{" "}
              <a className="link" href="https://developers.cloudflare.com/workers-ai/platform/privacy/" rel="noopener" target="_blank">
                does not train AI models on it
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              ), the email providers of my inboxes, and cal.com (bookings, under{" "}
              <a className="link" href="https://cal.com/privacy" rel="noopener" target="_blank">
                its own privacy policy
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              ). It may also be disclosed where the law requires it, or where needed to protect my rights or the safety of others.
            </p>
            <p>
              Some of these providers process data outside Sri Lanka, including in the United States. Where that happens, it is done under the
              safeguards their terms provide, as the applicable law requires.
            </p>
          </section>

          <section id="keep" aria-labelledby="keep-h">
            {h(5)}
            <p>
              Messages and booking details are kept only as long as needed to deal with your enquiry and any follow-up, then deleted, unless
              they must be kept longer to meet a legal obligation or to establish, exercise or defend legal claims. Anti-abuse data is
              discarded within ten minutes. Questions to the chat are not kept once they are answered. Browser preferences stay until you clear them.
            </p>
          </section>

          <section id="security" aria-labelledby="security-h">
            {h(6)}
            <p>
              The site is served over HTTPS only, and access to messages is limited to me. Reasonable technical and organisational measures
              are used to protect personal data, but no method of transmission or storage over the internet is completely secure, and absolute
              security cannot be guaranteed.
            </p>
          </section>

          <section id="rights" aria-labelledby="rights-h">
            {h(7)}
            <p>
              Subject to the conditions and exceptions in the applicable law, you may ask to access, correct, complete or delete your personal
              data, to withdraw consent, to object to or restrict its use, and, where the law provides, to receive it in a portable form.
            </p>
            <p>
              Send requests to {mail}. I may need to confirm your identity first, and will respond within the time the applicable law requires.
              A request may be refused or limited where the law permits, for example where it is manifestly unfounded or excessive, or where
              the data must be kept. You may also complain to the Data Protection Authority of Sri Lanka, or to the supervisory authority where
              you live (in the UK, the Information Commissioner&rsquo;s Office).
            </p>
          </section>

          <section id="other" aria-labelledby="other-h">
            {h(8)}
            <p>
              Links to other sites, such as LinkedIn, GitHub, opti5labs.com and cal.com, are provided for convenience; those sites have their
              own policies, and I am not responsible for their content or practices. The site is not directed at children under 16, and their
              data is not knowingly collected.
            </p>
            <p>
              This notice may be updated from time to time; the date at the top shows the latest version. It is provided for information and
              does not create any contractual rights or obligations.
            </p>
            <p>
              <TransitionLink href="/#contact" className="link">
                Back to Contact
              </TransitionLink>
            </p>
          </section>
        </article>
      </main>
      <Colophon home={false} />
    </>
  );
}
