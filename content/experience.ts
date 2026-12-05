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
