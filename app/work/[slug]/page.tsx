import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { projects } from "@/content/projects";
import { loadCaseStudy } from "@/lib/case-studies";
import { caseStudyGraph, pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { CaseFigure } from "@/components/case/CaseMdx";
import { TransitionLink } from "@/components/transitions/TransitionLink";
import { Colophon } from "@/components/sections/Colophon";
import { ArrowRight, ArrowUpRight } from "@/components/ui/icons";

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const data = await loadCaseStudy(slug);
  if (!data) return {};
  return pageMetadata({
    title: `${data.project.name}: case study`,
    description: data.frontmatter.description,
    path: `/work/${slug}`,
    project: data.project,
  });
}

export default async function CaseStudy({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const data = await loadCaseStudy(slug);
  if (!data) notFound();
  const { project, content, frontmatter } = data;
  const i = projects.findIndex((p) => p.slug === slug);
  const next = projects[(i + 1) % projects.length];
  const resources = frontmatter.resources;
  const links = (resources ?? project.links).map(({ href, label }) => (
    <a key={href} href={href} className="link tap gap-1" rel="noopener" target="_blank">
      {label}
      <ArrowUpRight />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  ));

  return (
    <>
      <JsonLd data={caseStudyGraph(project, frontmatter)} />
      <main id="main" className="case">
        <article className="wrap case-wrap" aria-labelledby="case-title">
          <header className="case-head">
            <p className="t-label text-meta">
              <TransitionLink href="/#projects" className="link">
                Projects
              </TransitionLink>{" "}
              / Case study
            </p>
            <h1 id="case-title" className="t-section mt-6">
              {project.name}
            </h1>
            <dl className="case-meta t-label mt-8">
              <div>
                <dt className="text-meta">Role</dt>
                <dd>{project.role}</dd>
              </div>
              <div>
                <dt className="text-meta">Dates</dt>
                <dd>{project.dates}</dd>
              </div>
              <div>
                <dt className="text-meta">Team</dt>
                <dd>{project.team}</dd>
              </div>
              {!resources && (
                <div>
                  <dt className="text-meta">Links</dt>
                  <dd className="flex flex-wrap gap-x-4">{links}</dd>
                </div>
              )}
            </dl>
            <p className="t-body case-summary mt-8">{frontmatter.summary}</p>
            {resources && (
              <nav aria-label="Resources" className="t-label mt-6">
                <p className="text-meta">Resources</p>
                <div className="flex flex-wrap gap-x-4">{links}</div>
              </nav>
            )}
          </header>

          <CaseFigure image={project.cover} n={1} priority />

          <div className="case-body">{content}</div>

          <nav className="case-next" aria-label="More projects">
            <TransitionLink href={`/work/${next.slug}`} className="case-next-link" data-cursor="Open">
              <span className="t-label text-meta">Next project</span>
              <span className="t-display-sm">
                {next.name} <ArrowRight />
              </span>
            </TransitionLink>
            <TransitionLink href="/#projects" className="link tap">
              Back to all projects
            </TransitionLink>
          </nav>
        </article>
      </main>
      <Colophon home={false} />
    </>
  );
}
