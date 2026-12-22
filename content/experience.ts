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
  | "ieee-sb"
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

export const opti5Name = "Opti5 Labs";

/**
 * Facts that both the home page (experienceSteps) and /cv (work, fellowships,
 * leadership, memberships) print, kept here once so the two cannot drift apart.
 */
const opti5Kind = "technology consultancy";
const opti5Clients = "Organic Marketing, Lindy Stays Resorts and Pro Futsal League";
const tutoringResult = "below 40% to 70%+ within one year";
export const ieeeViceChair = {
  title: "Vice Chairperson",
  org: "IEEE Robotics and Automation Society of IIT, IEEE Student Branch of IIT",
  dates: "Oct 2025 to Nov 2026",
};
export const bcsTitle = "Professional Member";

export const work: Entry[] = [
  {
    id: "opti5",
    title: "Co-Founder",
    org: opti5Name,
    place: "Colombo",
    dates: "Oct 2024 to present",
    body: `Co-founded a ${opti5Kind} that has delivered custom software for 20+ international SME clients across marketing, hospitality, automotive, finance and education, from requirements to deployment. Clients include ${opti5Clients}. Building the company's own products: YarnOS, OptiLearn and OptiConvo.`,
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
        text: "Kubernetes: fixed a misspelt topology.kubernetes.io/zone label in the docs.",
        href: "https://github.com/kubernetes/website/pull/57081",
        linkLabel: "PR #57081",
      },
      {
        text: "Apache Arrow: GH-20395, [R] Allow all cast options to be specified (PR #55839).",
        href: "https://github.com/apache/arrow/pull/55839",
        linkLabel: "PR #55839",
      },
    ],
  },
  {
    id: "anphaema",
    title: "Senior Examiner, Chemistry and Physics",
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
    body: `Taught junior students Python, HTML, CSS and basic computer science principles in weekly sessions, lifting grades from ${tutoringResult}.`,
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
    title: bcsTitle,
    org: "BCS, The Chartered Institute for IT",
    dates: "Nov 2026 to present",
  },
];

/**
 * Experience (Apollo): the pinned scene, in display order.
 * Each step shows the role title, organisation, dates and logos,
 * the dates and supporting bullets. Role dates only, never placement dates.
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
    "id": "opti5",
    "logos": [
      "opti5"
    ],
    "title": "Co-Founder",
    "org": "Opti5 Labs",
    "dates": "Oct 2024 to present",
    "lines": [
      {
        "text": `Co-founded a ${opti5Kind} serving **20+ international SME clients** across marketing, hospitality, automotive, finance and education. Managed projects from understanding the problem and agreeing requirements through to building and deployment.`
      },
      {
        "text": `Delivered software for clients including **${opti5Clients}**, while building Opti5 Labs’ own products alongside the client work.`
      },
      {
        "text": "Lead the team behind **YarnOS**, our flagship product. Other in-house products earned a **Google DeepMind feature** and a **track award from Cursor**."
      }
    ]
  },
  {
    "id": "open-source",
    "logos": [
      "quantlib",
      "ollama",
      "kubernetes",
      "arrow"
    ],
    "title": "Open Source Contributor",
    "org": "QuantLib, Ollama, Kubernetes, Apache Arrow",
    "dates": "Aug 2026 to present",
    "lines": [
      {
        "text": "**QuantLib:** Resolved a numerical failure in the **Ju quadratic American option pricing engine** by reformulating four simultaneous 0/0 divisions around their finite limiting ratio. Also uncovered and fixed an unreported put-option failure, preserving bit-identical reference results elsewhere. Added 20 regression cases and passed **1,452 tests and 13,505 assertions**. Merged after maintainer review and independent verification by the original issue reporter.",
        "href": "https://github.com/lballabio/QuantLib/pull/2739",
        "linkLabel": "PR #2739"
      },
      {
        "text": "**Ollama:** Fixed a settings-persistence bug in the app, ensuring partial updates preserve saved preferences the client leaves out.",
        "href": "https://github.com/ollama/ollama/pull/17880",
        "linkLabel": "PR #17880"
      },
      {
        "text": "**Kubernetes:** Corrected a misspelt `topology.kubernetes.io/zone` label in the documentation, fixing an incorrect configuration example.",
        "href": "https://github.com/kubernetes/website/pull/57081",
        "linkLabel": "PR #57081"
      },
      {
        "text": "**Apache Arrow:** Submitted a fix for the R-to-C++ casting interface, enabling three previously ignored options and correctly forwarding all six. Added regression tests for decimal truncation, invalid UTF-8, time overflow and explicit safety overrides.",
        "href": "https://github.com/apache/arrow/pull/55839",
        "linkLabel": "PR #55839"
      }
    ]
  },
  {
    "id": "ieee-lead",
    "logos": [
      "ieee-ras",
      "ieee-sb"
    ],
    "title": ieeeViceChair.title,
    "org": ieeeViceChair.org,
    "dates": ieeeViceChair.dates,
    "lines": [
      {
        "text": "**Youngest Event Vice Chairperson in IEEE IIT’s history.** Reached **2,500+ participants** through IIT’s IEEE RAS chapter, South Asia’s largest, and its IEEE Student Branch, Sri Lanka’s largest with **1,000+ members**."
      },
      {
        "text": "**Vice Chairperson of Program, HackSphere’26.** Co-led IEEE Day and IEEEXtreme 20.0 preparations with the Branch Chairperson. Led 70+ organisers and fixed registration, bringing in **200+ participants in under five days and 120+ new IEEE memberships**. Spoke to 100+ as a past national champion and organised a DSA workshop with Google SWE Damika Gamlath."
      },
      {
        "text": "**Vice Chairperson of Industry Outreach, MicroMaze 3.0 and TechTrek 3.0.** Led outreach teams securing **14 MicroMaze partners** and **11 TechTrek partnerships and visits**, including IFS, WSO2 and Virtusa."
      },
      {
        "text": "**Vice Chairperson of Logistics, RobotNexus.** Led 25+ managing venues, equipment and operations for robotics workshops and charity events."
      },
      {
        "text": "**Standing Committee and Industry Outreach Member, Vertex 25.** Contacted 150+ companies, onboarded three partners and moderated the event."
      }
    ]
  },
  {
    "id": "fellowships",
    "logos": [
      "scarlet",
      "handshake",
      "bcs",
      "ieee"
    ],
    "title": "Fellowships and memberships",
    "org": "Scarlet Fellows, Handshake, BCS, IEEE, Build Club",
    "dates": "Apr 2026 to present",
    "lines": [
      {
        "text": "**Cardinal Member, Scarlet Fellows** since April 2026."
      },
      {
        "text": "**AI Fellow, Handshake** since June 2026."
      },
      {
        "text": `**${bcsTitle}, BCS** since November 2026.`
      },
      {
        "text": "**Student Member, IEEE**, including the Computer Society, Robotics and Automation Society, and Computational Intelligence Society."
      },
      {
        "text": "**Member, Build Club Australia**"
      }
    ]
  },
  {
    "id": "lyceum-tutor",
    "logos": [
      "lyceum"
    ],
    "title": "Computer Science Tutor",
    "org": "Lyceum International Schools",
    "dates": "Sep 2020 to Sep 2021",
    "lines": [
      {
        "text": "Selected to teach junior students **Python, HTML, CSS and basic computer science principles** through weekly sessions."
      },
      {
        "text": `Helped students improve their grades from **${tutoringResult}**, building their programming skills and confidence in solving problems.`
      }
    ]
  },
  {
    "id": "lyceum-6s",
    "logos": [
      "lyceum"
    ],
    "title": "Student Leader",
    "org": "Lyceum International Schools",
    "dates": "Sep 2022 to Sep 2024",
    "lines": [
      {
        "text": "Served as **House Prefect, Student Leader, and President of Community Projects**, leading charity drives and fundraisers for Apeksha and Little Hearts."
      },
      {
        "text": "Organised inter-house competitions, assemblies and student activities."
      }
    ]
  },
  {
    "id": "anphaema",
    "logos": [
      "anphaema"
    ],
    "title": "Senior Examiner, Chemistry and Physics",
    "org": "Anphaema International",
    "dates": "Nov 2024 to Jun 2026",
    "lines": [
      {
        "text": "Marked and graded **400+ Pearson Edexcel IGCSE assessments** in Chemistry and Physics for multiple nation-wide classes."
      },
      {
        "text": "Kept marking consistent across assessments and supported exam supervision as an invigilator."
      }
    ]
  }
];
