import "server-only";
import { certifications } from "@/content/certifications";
import { education } from "@/content/education";
import { experienceSteps } from "@/content/experience";
import { feats } from "@/content/feats";
import { extraFacts } from "@/content/oracle";
import { about, contact, profile } from "@/content/profile";
import { otherProjects, projects } from "@/content/projects";
import { skills } from "@/content/skills";
import medusa from "@/content/case-studies/medusa.mdx";
import opticonvo from "@/content/case-studies/opticonvo.mdx";
import optilearn from "@/content/case-studies/optilearn.mdx";
import quantlib from "@/content/case-studies/quantlib.mdx";
import yarnos from "@/content/case-studies/yarnos.mdx";

/**
 * What the Oracle knows, built from content/ so it never drifts from the site.
 * The core facts go with every question. A case study is long, so it is added
 * only when the conversation is about that project: input is most of what an
 * answer costs, and the free allowance is fixed (lib/oracle/allowance.ts).
 *
 * Left out on purpose: the phone number and the middle name.
 */
const plain = (s: string) => s.replace(/\*\*|\\(?=\*)/g, "").replace(/\s+/g, " ").trim();
const bullet = (s: string) => `- ${plain(s)}`;
const link = (l: { label: string; href?: string }) => (l.href ? `[${l.label}](${l.href})` : l.label);

const section = (title: string, lines: string[]) => `## ${title}\n${lines.join("\n")}`;

export const coreFacts = [
  section("About", [
    bullet(about.lead),
    ...about.columns.map((c) => bullet(`${c.heading}: ${c.body}`)),
    `- Based in ${profile.location}.`,
    ...extraFacts.map(bullet),
  ]),
  section(
    "Achievements",
    feats.map((f) => bullet(`${f.title} (${[f.meta, f.date].filter(Boolean).join(", ")}). ${f.bullets.join(" ")}`)),
  ),
  section(
    "Featured projects",
    projects.map((p) =>
      bullet(
        `${p.name} (${p.role}, ${p.dates}, ${p.team}): ${p.description} ${p.result} Built with ${p.stack.join(", ")}. ` +
          `Links: ${[{ label: "Case study", href: `/work/${p.slug}` }, ...p.links, ...(p.cardLinks ?? []).filter((c) => !p.links.some((l) => l.href === c.href))].map(link).join(", ")}`,
      ),
    ),
  ),
  section(
    "Other projects",
    otherProjects
      .filter((p) => !p.self)
      .map((p) => bullet(`${p.name}${p.meta ? ` (${p.meta})` : ""}: ${p.line}${p.href ? ` ${link({ label: "Code", href: p.href })}` : ""}`)),
  ),
  section(
    "Experience and leadership",
    experienceSteps.map((s) =>
      bullet(`${s.title}, ${s.org} (${s.dates}). ${s.lines.map((l) => (l.href ? `${l.text} ${link({ label: l.linkLabel ?? "Link", href: l.href })}` : l.text)).join(" ")}`),
    ),
  ),
  section("Education", education.map((e) => bullet(`${e.title}, ${e.org} (${e.dates}). ${e.body}`))),
  section("Skills", [
    ...skills.map((s) => bullet(`${s.label}: ${s.items.join(", ")}`)),
    bullet(`Certifications: ${certifications.map((c) => `${c.title}, ${c.issuer}${c.year ? ` (${c.year})` : ""}`).join("; ")}`),
  ]),
  section("Getting in touch", [
    `- Email: [${contact.personal.email}](mailto:${contact.personal.email})`,
    `- For Opti5 Labs work: [${contact.projects.email}](mailto:${contact.projects.email}), [${contact.projects.site.label}](${contact.projects.site.href})`,
    `- Book a 30 minute call: [cal.com](${profile.links.cal})`,
    `- [LinkedIn](${profile.links.linkedin}), [GitHub](${profile.links.github}), [CV as a PDF](${profile.cv}), [one-page CV](/cv)`,
    "- The contact form and phone number are in the [Contact section](/#contact).",
  ]),
].join("\n\n");

/** The prose of a case study: no front matter, no components. */
const prose = (mdx: string) =>
  mdx
    .replace(/^---[\s\S]*?\n---\n/, "")
    .replace(/^<(?:Figure|Photo|Flow)\b.*$/gm, "")
    .replace(/<Todo>[\s\S]*?<\/Todo>/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

/** What a visitor might call each project, beyond its name. */
const caseStudies: { slug: string; asks: RegExp; text: string }[] = [
  { slug: "optilearn", asks: /opti\s?-?learn|gemma|deep\s?mind|refugee|classroom/i, text: prose(optilearn) },
  { slug: "yarnos", asks: /yarn\s?-?os|apparel|factor(?:y|ies)|fabric|garment/i, text: prose(yarnos) },
  { slug: "opticonvo", asks: /opti\s?-?convo|cursor|buildathon|beyond presence|avatar/i, text: prose(opticonvo) },
  { slug: "medusa", asks: /medusa|ibm|sandbox/i, text: prose(medusa) },
  { slug: "quantlib", asks: /quant\s?-?lib|american option|option pricing|quant finance/i, text: prose(quantlib) },
];

/** At most this many case studies go with one question, the latest mentioned first. */
const MAX_CASE_STUDIES = 2;

/** The facts for one question. `asked` is what the visitor has written, newest first. */
export function factsFor(asked: string[]) {
  const chosen = new Set<(typeof caseStudies)[number]>();
  for (const text of asked) for (const study of caseStudies) if (study.asks.test(text)) chosen.add(study);
  return [
    coreFacts,
    ...[...chosen]
      .slice(0, MAX_CASE_STUDIES)
      .map((s) => `## Case study in Chanitha's words: ${projects.find((p) => p.slug === s.slug)?.name}\n${s.text}`),
  ].join("\n\n");
}
