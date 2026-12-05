import type { Metadata } from "next";
import { profile, seo } from "@/content/profile";

export const SITE_URL = profile.url;

export const baseMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: seo.title, template: "%s · Chanitha Abeygunawardena" },
  description: seo.description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "Chanitha Abeygunawardena",
    title: seo.title,
    description: seo.description,
    locale: "en_GB",
  },
  twitter: { card: "summary_large_image", title: seo.title, description: seo.description },
  authors: [{ name: profile.name, url: SITE_URL }],
  creator: profile.name,
};

export const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: "Software Engineer",
  url: SITE_URL,
  email: `mailto:${profile.email}`,
  address: { "@type": "PostalAddress", addressLocality: "Colombo", addressCountry: "LK" },
  alumniOf: [
    { "@type": "CollegeOrUniversity", name: "University of Westminster" },
    { "@type": "CollegeOrUniversity", name: "Informatics Institute of Technology" },
  ],
  worksFor: { "@type": "Organization", name: "Opti5 Labs", url: profile.links.opti5 },
  sameAs: [profile.links.linkedin, profile.links.github],
};

export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title: `${title} · Chanitha Abeygunawardena`, description, url: `${SITE_URL}${path}` },
  };
}
