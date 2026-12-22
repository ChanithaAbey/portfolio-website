import "server-only";
import { projects } from "@/content/projects";
import medusa from "@/content/case-studies/medusa.mdx";
import opticonvo from "@/content/case-studies/opticonvo.mdx";
import optilearn from "@/content/case-studies/optilearn.mdx";
import quantlib from "@/content/case-studies/quantlib.mdx";
import yarnos from "@/content/case-studies/yarnos.mdx";

/**
 * The case studies the Oracle reads after its brain (content/brain.md). A case
 * study is long, so it is added only when the conversation is about that
 * project: input is most of what an answer costs, and the free allowance is
 * fixed (lib/oracle/allowance.ts).
 */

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

/** The case studies for one question. `asked` is what the visitor has written, newest first. */
export function caseStudiesFor(asked: string[]) {
  const chosen = new Set<(typeof caseStudies)[number]>();
  for (const text of asked) for (const study of caseStudies) if (study.asks.test(text)) chosen.add(study);
  return [...chosen]
    .slice(0, MAX_CASE_STUDIES)
    .map((s) => `# Case study in Chanitha's words: ${projects.find((p) => p.slug === s.slug)?.name}\n\n${s.text}`);
}
