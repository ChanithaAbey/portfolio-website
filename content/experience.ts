/** Logo keys, resolved in lib/logos.ts against public/images/logos/. */
export type LogoKey =
  | "opti5"
  | "quantlib"
  | "ollama"
  | "kubernetes"
  | "arrow"
  | "anphaema"
  | "lyceum"
  | "ieee"
  | "ieee-ras"
  | "iit"
  | "westminster"
  | "scarlet"
  | "handshake"
  | "bcs"
  // Certification issuers (Skills).
  | "google"
  | "microsoft"
  | "upenn"
  | "vanderbilt"
  | "duke"
  | "jhu";

export type Entry = {
  id: string;
  title: string;
  org: string;
  place?: string;
  dates: string;
  body?: string;
  bullets?: { text: string; href?: string; linkLabel?: string }[];
  link?: { label: string; href: string };
  /** Photo id from content/photos.ts (only if consented). */
  photo?: string;
};

export const work: Entry[] = [
  {
    id: "opti5",
    title: "Co-Founder",
    org: "Opti5 Labs",
    place: "Colombo",
    dates: "Oct 2024 to present",
    body: "Co-founded a technology consultancy that has delivered custom software for 20+ SME clients across marketing, hospitality, automotive, finance and education, from requirements to deployment. Clients include Organic, Lindy Stays and Pro Futsal League. Building the company's own products: YarnOS, OptiLearn and OptiConvo.",
    link: { label: "opti5labs.com", href: "https://opti5labs.com" },
  },
  {
    id: "open-source",
    title: "Open Source Contributor",
    org: "QuantLib, Ollama, Kubernetes, Apache Arrow",
    place: "Remote",
    dates: "Aug 2026 to present",
    bullets: [
      {
        text: "QuantLib: fixed the Ju quadratic American option engine returning NaN at a zero risk-free rate.",
        href: "https://github.com/lballabio/QuantLib/pull/2739",
        linkLabel: "PR #2739",
      },
      {
        text: "Ollama: fixed the app UI discarding settings the client did not send.",
        href: "https://github.com/ollama/ollama/pull/17880",
        linkLabel: "PR #17880",
      },
      {
        text: "Kubernetes: fixed a misspelled topology.kubernetes.io/zone label in the docs.",
        href: "https://github.com/kubernetes/website/pull/57081",
        linkLabel: "PR #57081",
      },
      {
        // TODO(chanitha): confirm the Apache Arrow PR status and link.
        text: "Apache Arrow: GH-20395, [R] Allow all cast options to be specified (PR #55839).",
      },
    ],
  },
  {
    id: "anphaema",
    title: "Senior Examiner, Chemistry and Physics (contract)",
    org: "Anphaema International",
    place: "Wattala",
    dates: "Nov 2024 to Jun 2026",
    body: "Marked 400+ Pearson Edexcel IGCSE Chemistry and Physics assessments and supported exam supervision.",
  },
  {
    id: "lyceum-tutor",
    title: "Computer Science Tutor",
    org: "Lyceum International Schools",
    place: "Colombo",
    dates: "Sep 2020 to Sep 2021",
    body: "Taught junior students programming fundamentals and problem solving in weekly sessions, lifting grades from about 50% to 75%+.",
  },
];

export const fellowships: Entry[] = [
  {
    id: "scarlet",
    title: "Cardinal Member",
    org: "Scarlet Fellows (Stanford Venture Fellowship 2026)",
    dates: "Apr 2026 to present",
  },
  { id: "handshake", title: "AI Fellow", org: "Handshake", dates: "Jun 2026 to present" },
  {
    id: "bcs",
    title: "Honorary Professional Member",
    org: "BCS, The Chartered Institute for IT",
    dates: "Nov 2026 to present",
  },
];

/**
 * Experience (Apollo): the pinned scene, one step per screen, in this order.
 * Each step shows its logos above the role title, then the organisation,
 * the dates and one or two short lines. Role dates only, never placement dates.
 */
export type ExperienceLine = { text: string; href?: string; linkLabel?: string };
export type ExperienceStep = {
  id: string;
  logos: LogoKey[];
  title: string;
  org: string;
  dates: string;
  lines: ExperienceLine[];
};

export const experienceSteps: ExperienceStep[] = [
  {
    id: "opti5",
    logos: ["opti5"],
    title: "Co-Founder",
    org: "Opti5 Labs, Colombo",
    dates: "Oct 2024 to present",
    lines: [
      { text: "Custom software for 20+ SME clients across marketing, hospitality, automotive, finance and education, from requirements to deployment." },
      { text: "Building the company's own products: YarnOS, OptiLearn and OptiConvo.", href: "https://opti5labs.com", linkLabel: "opti5labs.com" },
    ],
  },
  {
    id: "open-source",
    logos: ["quantlib", "ollama", "kubernetes", "arrow"],
    title: "Open Source Contributor",
    org: "QuantLib, Ollama, Kubernetes, Apache Arrow",
    dates: "Aug 2026 to present",
    lines: [
      { text: "QuantLib: fixed the Ju quadratic American option engine returning NaN at a zero risk-free rate.", href: "https://github.com/lballabio/QuantLib/pull/2739", linkLabel: "PR #2739" },
      { text: "Ollama: fixed the app UI discarding settings the client did not send.", href: "https://github.com/ollama/ollama/pull/17880", linkLabel: "PR #17880" },
      { text: "Kubernetes: fixed a misspelled topology.kubernetes.io/zone label in the docs.", href: "https://github.com/kubernetes/website/pull/57081", linkLabel: "PR #57081" },
      // TODO(chanitha): confirm the Apache Arrow PR status and link.
      { text: "Apache Arrow: GH-20395, [R] Allow all cast options to be specified (PR #55839)." },
    ],
  },
  {
    id: "anphaema",
    logos: ["anphaema"],
    title: "Senior Examiner, Chemistry and Physics",
    org: "Anphaema International, Wattala",
    dates: "Nov 2024 to Jun 2026",
    lines: [{ text: "Marked 400+ Pearson Edexcel IGCSE Chemistry and Physics assessments and supported exam supervision." }],
  },
  {
    id: "lyceum-tutor",
    logos: ["lyceum"],
    title: "Computer Science Tutor",
    org: "Lyceum International Schools, Colombo",
    dates: "Sep 2020 to Sep 2021",
    lines: [{ text: "Taught junior students programming fundamentals and problem solving in weekly sessions, lifting grades from about 50% to 75%+." }],
  },
  {
    id: "ieee-lead",
    logos: ["ieee", "ieee-ras"],
    title: "Vice Chairperson",
    org: "IEEE Robotics and Automation Society of IIT",
    dates: "Nov 2025 to Nov 2026",
    lines: [
      { text: "The youngest Vice Chairperson in the history of IEEE at IIT, across four events reaching 2,500+ participants." },
      { text: "HackSphere'26, Vice Chairperson of Program (Sep to Nov 2026): a month-long series building up to IEEEXtreme 20.0 with a committee of 70+; 200+ participants in under 5 days and 120+ new IEEE memberships." },
    ],
  },
  {
    id: "ieee-events",
    logos: ["ieee", "iit"],
    title: "Industry Outreach and Logistics",
    org: "IEEE Student Branch of IIT",
    dates: "Oct 2025 to Nov 2026",
    lines: [
      { text: "MicroMaze 3.0 (May to Sep 2026): secured 14 partners for a 600+ participant robotics competition." },
      { text: "TechTrek 3.0 (Jan to May 2026): led a team of 22, closing 11 partnerships with firms including IFS, WSO2 and Virtusa." },
      { text: "RobotNexus (Feb to Jun 2026): led a team of 26 running venues, equipment and on-the-day operations." },
      { text: "Vertex 25 (Oct 2025 to Nov 2026): reached 150+ companies including Microsoft, Unilever and Cinnamon Hotels." },
    ],
  },
  {
    id: "fellowships",
    logos: ["scarlet", "handshake", "bcs"],
    title: "Fellowships and memberships",
    org: "Scarlet Fellows, Handshake, BCS",
    dates: "Apr 2026 to present",
    lines: [
      { text: "Cardinal Member, Scarlet Fellows (Stanford Venture Fellowship 2026), from Apr 2026." },
      { text: "AI Fellow, Handshake, from Jun 2026." },
      { text: "Honorary Professional Member, BCS, The Chartered Institute for IT, from Nov 2026." },
    ],
  },
  {
    id: "education",
    logos: ["westminster", "iit", "lyceum"],
    title: "Education",
    org: "University of Westminster, IIT, Lyceum International School",
    dates: "2012 to 2029",
    lines: [
      { text: "BEng (Hons) Software Engineering, University of Westminster via IIT, Sep 2025 to May 2029 (expected): Dean's List, IIT Achiever's Award Scholarship." },
      { text: "Foundation Certificate in Computing, IIT, Sep 2024 to Sep 2025: Distinction." },
      { text: "Pearson Edexcel International GCSE, Lyceum International School, 2012 to 2024: 7 A*." },
    ],
  },
  {
    id: "lyceum-6s",
    logos: ["lyceum"],
    title: "President of the 6S Committee",
    org: "Lyceum International School",
    dates: "Sep 2022 to Sep 2024",
    lines: [{ text: "House Prefect and Student Leader; chaired community projects and fundraisers for Apeksha and Little Hearts." }],
  },
];
