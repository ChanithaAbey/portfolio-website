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

/**
 * Per-page metadata. Setting openGraph here replaces the parent's object, so
 * the card is named explicitly here (the site card by default).
 */
export function pageMetadata({
  title,
  description,
  path,
  image = "/opengraph-image",
}: {
  title: string;
  description: string;
  path: string;
  /** Social card URL; case studies pass their own generated card. */
  image?: string;
}): Metadata {
  const ogTitle = `${title} · Chanitha Abeygunawardena`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: "Chanitha Abeygunawardena",
      locale: "en_GB",
      title: ogTitle,
      description,
      url: `${SITE_URL}${path}`,
      images: [{ url: image, width: 1200, height: 630, alt: "Chanitha Abeygunawardena, software engineer." }],
    },
    twitter: { card: "summary_large_image", title: ogTitle, description },
  };
}
