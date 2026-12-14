import "server-only";
import fs from "node:fs";
import path from "node:path";
import { compileMDX } from "next-mdx-remote/rsc";
import { caseComponents } from "@/components/case/CaseMdx";
import { getProject } from "@/content/projects";

type Frontmatter = {
  summary: string;
  description: string;
  datePublished: string;
  dateModified: string;
  resources?: { label: string; href: string }[];
};

export async function loadCaseStudy(slug: string) {
  const project = getProject(slug);
  if (!project) return null;

  const file = path.join(process.cwd(), "content", "case-studies", `${slug}.mdx`);
  if (!fs.existsSync(file)) return null;

  const { content, frontmatter } = await compileMDX<Frontmatter>({
    source: fs.readFileSync(file, "utf8"),
    components: caseComponents(project),
    // Our MDX uses expressions such as steps={[...]}.
    options: { parseFrontmatter: true, blockJS: false, blockDangerousJS: true },
  });
  return { project, content, frontmatter };
}
