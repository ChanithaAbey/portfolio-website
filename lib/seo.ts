import type { Metadata } from "next";
import { fields, jobTitles, profile, profileFacts, sameAs, sections, seo } from "@/content/profile";
import { memberOrganisations } from "@/content/certifications";
import { schools } from "@/content/education";
import { opti5Name } from "@/content/experience";
import { feats } from "@/content/feats";
import { ieeeStudentBranch } from "@/content/leadership";
import type { Project } from "@/content/projects";
import { profileSkills } from "@/content/skills";

export const SITE_URL = profile.url;

export const baseMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: seo.title, template: `%s · ${profile.name}` },
  robots: {
    index: true,
    follow: true,
    "max-image-preview": "large",
    "max-snippet": -1,
  },
  authors: [{ name: profile.name, url: SITE_URL }],
  creator: profile.name,
};

/**
 * The one share image for every page (WhatsApp, LinkedIn, iMessage, Slack,
 * Google), drawn once by scripts/make-og.mts. Nothing else is offered to a
 * crawler as og:image, twitter:image or a page's JSON-LD image: given a
 * choice, WhatsApp and Google pick the portrait crops over the card.
 */
export const siteCard = {
  width: 1200,
  height: 630,
  type: "image/jpeg",
  // Versioned: a new design gets a new name, so no cache serves the old card.
  url: `${SITE_URL}/og/chanitha-abeygunawardena-v2.jpg`,
  alt: `${profile.name}: portrait and name in white lettering on black.`,
};

const siteCardImage = {
  "@id": `${SITE_URL}/#share-card`,
  "@type": "ImageObject",
  url: siteCard.url,
  contentUrl: siteCard.url,
  width: siteCard.width,
  height: siteCard.height,
  caption: siteCard.alt,
};

function socialMetadata(title: string, description: string, url: string) {
  return {
    openGraph: { title, description, url, siteName: profile.name, locale: "en_GB", images: [siteCard] },
    twitter: { card: "summary_large_image", title, description, images: [siteCard] },
  } satisfies Pick<Metadata, "openGraph" | "twitter">;
}

const homeSocial = socialMetadata(seo.shareTitle, seo.description, SITE_URL);

export const homeMetadata: Metadata = {
  description: seo.description,
  alternates: { canonical: SITE_URL },
  ...homeSocial,
  openGraph: {
    ...homeSocial.openGraph,
    type: "profile",
    firstName: profile.firstName,
    lastName: profile.lastName,
  },
};

export function pageMetadata({
  title,
  description,
  path,
  project,
}: {
  title: string;
  description: string;
  path?: string;
  project?: { slug: string; name: string };
}): Metadata {
  const url = `${SITE_URL}${path ?? ""}`;
  const social = socialMetadata(`${title} · ${profile.name}`, description, url);
  return {
    title,
    description,
    alternates: path ? { canonical: url } : undefined,
    ...social,
    openGraph: { ...social.openGraph, type: project ? "article" : "website" },
  };
}

const website = { "@id": `${SITE_URL}/#website` };
const person = { "@id": `${SITE_URL}/#person` };
const opti5 = { "@id": `${SITE_URL}/#opti5` };

export type SeoGraph = {
  "@context": "https://schema.org";
  "@graph": Record<string, unknown>[];
};

function graph(...nodes: SeoGraph["@graph"]): SeoGraph {
  return { "@context": "https://schema.org", "@graph": nodes };
}

export function profileGraph() {
  const westminster = { "@type": "CollegeOrUniversity", ...schools.westminster };
  const iit = { "@type": "CollegeOrUniversity", ...schools.iit };
  const { middleName, nationality, description, dateCreated, dateModified } = profileFacts;

  return graph(
    {
      ...website,
      "@type": "WebSite",
      name: profile.name,
      alternateName: [profile.shortName, new URL(SITE_URL).hostname],
      url: SITE_URL,
      inLanguage: "en-GB",
      publisher: person,
    },
    {
      "@id": `${SITE_URL}/#profile`,
      "@type": "ProfilePage",
      url: SITE_URL,
      name: profile.name,
      mainEntity: person,
      isPartOf: website,
      primaryImageOfPage: siteCardImage,
      dateCreated,
      dateModified,
    },
    {
      ...person,
      "@type": "Person",
      name: profile.name,
      alternateName: [profile.shortName, `${profile.firstName} ${middleName}`, `${profile.firstName} ${middleName} ${profile.lastName}`],
      givenName: profile.firstName,
      additionalName: middleName,
      familyName: profile.lastName,
      description,
      jobTitle: jobTitles,
      worksFor: opti5,
      image: { "@id": siteCardImage["@id"] },
      url: SITE_URL,
      email: `mailto:${profile.email}`,
      nationality: { "@type": "Country", name: nationality },
      homeLocation: { "@type": "Place", name: profile.location },
      affiliation: [westminster, iit, { "@type": "Organization", name: ieeeStudentBranch }],
      alumniOf: [{ "@type": "HighSchool", ...schools.lyceum }, iit],
      memberOf: Object.values(memberOrganisations).map((name) => ({ "@type": "Organization", name })),
      award: feats.flatMap(({ awards }) => awards ?? []),
      knowsAbout: [...fields, ...profileSkills],
      sameAs,
    },
    {
      ...opti5,
      "@type": "Organization",
      name: opti5Name,
      url: profile.links.opti5,
      founder: person,
    },
  );
}

function breadcrumbs(url: string, ...trail: { name: string; url: string }[]) {
  return {
    "@id": `${url}#breadcrumbs`,
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", url: SITE_URL }, ...trail].map(({ name, url }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: url,
    })),
  };
}

export function webPageGraph(name: string, path: "/cv" | "/privacy") {
  const url = `${SITE_URL}${path}`;
  const breadcrumb = breadcrumbs(url, { name, url });
  return graph(
    {
      "@id": `${url}#page`,
      "@type": "WebPage",
      name,
      url,
      isPartOf: website,
      primaryImageOfPage: siteCardImage,
      about: path === "/cv" ? person : undefined,
      breadcrumb: { "@id": breadcrumb["@id"] },
    },
    breadcrumb,
  );
}

type CaseDates = { description: string; datePublished: string; dateModified: string };

export function caseStudyGraph(project: Project, { description, datePublished, dateModified }: CaseDates) {
  const url = `${SITE_URL}/work/${project.slug}`;
  const software = { "@id": `${url}#software` };
  const source = project.links.find(({ label }) => label === "Code" || label === "PR");
  const live = project.links.find(({ label }) => label === "Live");
  const breadcrumb = breadcrumbs(url, { name: sections.projects.title, url: `${SITE_URL}/#${sections.projects.id}` }, { name: project.name, url });

  return graph(
    {
      "@id": `${url}#article`,
      "@type": "TechArticle",
      url,
      isPartOf: website,
      headline: `${project.name}: case study`,
      description,
      image: siteCardImage,
      author: person,
      publisher: person,
      about: software,
      datePublished,
      dateModified,
    },
    { ...person, "@type": "Person", name: profile.name, url: SITE_URL },
    {
      ...software,
      "@type": "SoftwareSourceCode",
      name: project.name,
      url: source?.href ?? live?.href,
      codeRepository: source?.label === "PR" ? new URL("../", source.href).href : source?.href,
    },
    breadcrumb,
  );
}
