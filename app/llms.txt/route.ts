import { feats } from "@/content/feats";
import { profile, profileFacts, about } from "@/content/profile";
import { projects } from "@/content/projects";
import { loadCaseStudy } from "@/lib/case-studies";
import { SITE_URL } from "@/lib/seo";

/**
 * A plain-text summary for AI assistants (llmstxt.org), built from content/*.ts so it
 * never drifts from the site. Google Search does not read it. Keep it to what the pages
 * already say: no middle name, no phone number. The IEEEXtreme 18.0 award is the /cv line,
 * so its ranking comes with the age ruling and IIT's award.
 */
export const dynamic = "force-static";

export async function GET() {
  const caseStudies = (await Promise.all(projects.map(({ slug }) => loadCaseStudy(slug)))).filter(
    (study) => study !== null,
  );

  const text = [
    `# ${profile.name}`,
    "",
    `> ${profileFacts.description}`,
    "",
    about.summary[1],
    "",
    "## About",
    "",
    ...about.columns.map(({ heading, body }) => `- ${heading}: ${body}`),
    "",
    "## Awards and recognition",
    "",
    ...feats.flatMap(({ id, awards, cvLine }) => (id === "ieeextreme" ? [cvLine] : (awards ?? []))).map((award) => `- ${award}`),
    "",
    "## Projects",
    "",
    ...caseStudies.map(
      ({ project, frontmatter }) => `- [${project.name}](${SITE_URL}/work/${project.slug}): ${frontmatter.description}`,
    ),
    "",
    "## Pages",
    "",
    `- [Home](${SITE_URL}): the full portfolio`,
    `- [CV](${SITE_URL}/cv): experience, projects, leadership, education and skills on one printable page`,
    `- [Privacy](${SITE_URL}/privacy): how chanitha.com handles personal data`,
    "",
    "## Elsewhere",
    "",
    `- [LinkedIn](${profile.links.linkedin})`,
    `- [GitHub](${profile.links.github})`,
    `- [Opti5 Labs](${profile.links.opti5})`,
    "",
  ].join("\n");

  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
