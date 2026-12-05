// Single source of truth for identity and contact. Never add a phone number or referee details.
export const profile = {
  name: "Chanitha Abeygunawardena",
  shortName: "Chanitha",
  firstName: "Chanitha",
  lastName: "Abeygunawardena",
  tagline: "SWE | FinTech | AI&ML | Data Sci",
  role: "Software Engineer",
  location: "Colombo, Sri Lanka",
  coords: "6.9271° N, 79.8612° E",
  timezone: "Asia/Colombo",
  status: "Open to work · Colombo · On-site, hybrid or remote",
  email: "chanitha.abey22@gmail.com",
  links: {
    linkedin: "https://www.linkedin.com/in/chanitha-abeygunawardena/",
    github: "https://github.com/ChanithaAbey",
    cal: "https://cal.com/chanitha",
    opti5: "https://opti5labs.com",
  },
  cv: "/chanitha-cv.pdf",
  url: "https://chanitha.com",
};

export const intro =
  "Software engineering undergraduate at the University of Westminster (IIT), co-founder of Opti5 Labs, and open-source contributor to QuantLib, Kubernetes and Ollama.";

export const seo = {
  title: "Chanitha Abeygunawardena · Software Engineer",
  description: intro,
};

/** Origin bio. The last sentence of the last paragraph gets the word-by-word reveal. */
export const bio = {
  paragraphs: [
    "I'm a second-year software engineering student at the University of Westminster, studying at IIT in Colombo. I got into computing through maths olympiads, representing Sri Lanka at SEAMO, and I still like problems that have a right answer you can prove.",
    "Today I build AI products with Opti5 Labs, the consultancy I co-founded in 2024, and contribute fixes to open-source projects like QuantLib, Kubernetes and Ollama.",
  ],
  lastSentence:
    "Most of my work sits where software meets real constraints: classrooms without internet, factory floors, pricing engines that must not return NaN.",
  facts: [
    { label: "Based in", value: "Colombo, Sri Lanka" },
    {
      label: "Studying",
      value: "BEng (Hons) Software Engineering, University of Westminster (IIT), Dean's List",
    },
    { label: "Building", value: "Opti5 Labs, YarnOS, OptiLearn" },
  ],
};

export const cvSummary =
  "Second-year BEng (Hons) Software Engineering undergraduate at the University of Westminster (IIT), on the Dean's List and the IIT Achiever's Award Scholarship. Mathematical Olympiad medallist and 1st in Sri Lanka at IEEEXtreme 18.0. Co-founder of Opti5 Labs (20+ SME clients) and product owner of YarnOS. Built OptiLearn, featured by Google DeepMind as one of 22 projects from 1,600+ submissions, and OptiConvo, a Cursor Colombo Buildathon track winner. Open-source contributor to QuantLib, Kubernetes and Ollama.";

/** Public proof documents, linked beside the Dean's List and scholarship lines. */
export const proofDocs = {
  deansList: { href: "/docs/deans-list.pdf", label: "Dean's List letter (PDF)" },
  scholarship: { href: "/docs/scholarship-letter.pdf", label: "Scholarship letter (PDF)" },
};

export const proofStrip: { label: string; items: string[] }[] = [
  {
    label: "Studied at",
    items: ["University of Westminster", "Informatics Institute of Technology"],
  },
  { label: "Featured by", items: ["Google DeepMind (Awesome Gemma)"] },
  {
    label: "Fellow",
    items: ["Stanford Venture Fellowship, Scarlet Fellows", "Handshake AI Fellow"],
  },
  { label: "Contributed to", items: ["QuantLib", "Kubernetes", "Ollama", "Apache Arrow"] },
  {
    label: "Competed at",
    items: [
      "IEEEXtreme",
      "Southeast Asian Mathematical Olympiad",
      "Cursor Colombo Buildathon",
      "IBM Bob 2.0 Hackathon",
    ],
  },
];

export const contact = {
  hiring: {
    title: "Hiring?",
    body: "For internships, placements and graduate roles. Everything you need is one click away.",
    // TODO(chanitha): confirm the reply time.
    replyNote: "Usually replies within 24 hours",
  },
  project: {
    title: "Working on something?",
    body: "I build AI products, web platforms and data tools with Opti5 Labs. If you're scoping an idea or stuck on a build, book a call and we'll work out whether I can help.",
    offers: [
      "AI and LLM features",
      "Web platforms",
      "Data and ML prototypes",
      "Technical advice for early teams",
    ],
  },
  // TODO(chanitha): if one specific event type should open, set this to "chanitha/<event-slug>".
  calLink: "chanitha",
};

export const sections = {
  about: { id: "about", numeral: "I", myth: "Origin", title: "About", summary: "Where the maths started." },
  feats: {
    id: "feats",
    numeral: "II",
    myth: "Feats",
    title: "Achievements",
    summary: "Results, with the numbers attached.",
  },
  work: {
    id: "work",
    numeral: "III",
    myth: "Workshop",
    title: "Projects",
    summary: "Things I've built, and what they had to survive.",
  },
  experience: {
    id: "experience",
    numeral: "IV",
    myth: "Voyage",
    title: "Experience",
    summary: "Where I've worked, led and studied.",
  },
  skills: {
    id: "skills",
    numeral: "V",
    myth: "Instruments",
    title: "Skills",
    summary: "The tools on the bench.",
  },
  contact: {
    id: "contact",
    numeral: "VI",
    myth: "Wings",
    title: "Contact",
    summary: "Two ways out of the labyrinth.",
  },
} as const;

export const navLinks = [
  { id: "work", label: "Work" },
  { id: "feats", label: "Feats" },
  { id: "experience", label: "Experience" },
  { id: "contact", label: "Contact" },
] as const;
