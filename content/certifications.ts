import { bcsTitle, type LogoKey } from "./experience";

/**
 * `name` is the full line (the CV prints it); `issuer` and `title` split it for
 * the Skills section, which shows the issuer's logo (public/images/logos/)
 * but not the year. `year` is left out where it is not known yet.
 */
export const certifications: { name: string; issuer: string; title: string; logo: LogoKey; year?: string }[] = [
  { name: "BCS Foundation Certificate in AI", issuer: "BCS, The Chartered Institute for IT", title: "Foundation Certificate in AI", logo: "bcs", year: "2026" },
  { name: "Microsoft AI on Azure", issuer: "Microsoft", title: "AI on Azure", logo: "microsoft", year: "2025" },
  { name: "UPenn Machine Learning Essentials", issuer: "University of Pennsylvania", title: "Machine Learning Essentials", logo: "upenn", year: "2025" },
  {
    name: "Vanderbilt AI Agents and Agentic AI Architecture in Python",
    issuer: "Vanderbilt University",
    title: "AI Agents and Agentic AI Architecture in Python",
    logo: "vanderbilt",
    year: "2025",
  },
  { name: "Duke Java Programming", issuer: "Duke University", title: "Java Programming", logo: "duke", year: "2025" },
  { name: "Johns Hopkins HTML, CSS and JavaScript", issuer: "Johns Hopkins University", title: "HTML, CSS and JavaScript", logo: "jhu", year: "2025" },
  { name: "Google Prompt Design in Vertex AI", issuer: "Google Cloud", title: "Prompt Design in Vertex AI", logo: "google", year: "2026" },
  { name: "IIT English Communication Skills for IT", issuer: "Informatics Institute of Technology", title: "English Communication Skills for IT", logo: "iit" },
];

export const memberOrganisations = {
  scarlet: "Scarlet Fellows",
  bcs: "BCS, The Chartered Institute for IT",
  ieee: "IEEE",
  buildClub: "Build Club Australia",
};

/** For /cv. The home page lists the same in its "Fellowships and memberships" step (experience.ts). */
export const memberships = [
  `${memberOrganisations.scarlet}, Cardinal Member (Stanford Venture Fellowship 2026)`,
  "Handshake AI Fellow",
  `${memberOrganisations.bcs}, ${bcsTitle}`,
  `${memberOrganisations.ieee}, Student Member (Computer Society, Robotics and Automation Society, Computational Intelligence Society)`,
  `${memberOrganisations.buildClub}, Member`,
];
