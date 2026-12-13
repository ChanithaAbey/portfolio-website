// Single source of truth for identity and contact. The one phone number is the one Chanitha
// asked to show in Contact (it is also on the CV). Never add referee details.
// House rules: British English, no emojis, no em or en dashes, never address recruiters or
// hiring, never show availability, location preferences or reply times.
export const profile = {
  name: "Chanitha Abeygunawardena",
  shortName: "Chanitha",
  firstName: "Chanitha",
  lastName: "Abeygunawardena",
  role: "Software Engineer",
  location: "Colombo, Sri Lanka",
  timezone: "Asia/Colombo",
  email: "chanitha.abey22@gmail.com",
  links: {
    linkedin: "https://www.linkedin.com/in/chanitha-abeygunawardena/",
    github: "https://github.com/ChanithaAbey",
    cal: "https://cal.com/chanitha/30min",
    opti5: "https://opti5labs.com",
  },
  cv: "/chanitha-cv.pdf",
  url: "https://chanitha.com",
};

/** The hero line types, deletes and types the next one. A static copy is given to screen readers. */
export const heroLines = [
  "International Olympiad Medallist and IIT Achiever's Scholar",
  "Co-founder of Opti5 Labs",
  "Software Engineering Undergraduate",
  "Open Source and Competitive Programming",
];

export const intro =
  "Software engineering undergraduate at the University of Westminster (IIT), co-founder of Opti5 Labs, and open-source contributor to QuantLib, Kubernetes and Ollama.";

export const seo = {
  title: "Chanitha Abeygunawardena · Software Engineer",
  description: intro,
};

/** About (Athena). The lead sits on a cobalt panel; the columns sit around the statue. */
export const about = {
  lead: "International Olympiad Medallist, 1st in Sri Lanka at IEEEXtreme 18.0, and above all a builder: of AI systems, passionate communities and working robots.",
  columns: [
    {
      heading: "Studying",
      body: "Second-year BEng (Hons) Software Engineering undergraduate at the University of Westminster (IIT), on the Dean's List and the IIT Achiever's Award Scholarship.",
    },
    {
      heading: "Building",
      body: "Co-founder of Opti5 Labs (20+ international SME clients), building AI products: OptiLearn, featured by Google DeepMind as one of 22 projects from 1,600+ submissions; OptiConvo, Beyond Presence Track winner at the Cursor Colombo Buildathon and IIT National Gold 2026; and YarnOS, an AI quality-assurance platform for apparel factories, as product owner.",
    },
    {
      heading: "Contributing",
      body: "Open-source contributor to QuantLib, Kubernetes and Ollama.",
    },
    {
      heading: "Leading",
      body: "Youngest Vice Chairperson in the history of IEEE at IIT; has led cross-functional teams of 100+ and secured industry partners for national IEEE events.",
    },
  ],
};

export const cvSummary =
  "International Olympiad Medallist and 1st in Sri Lanka at IEEEXtreme 18.0. Second-year BEng (Hons) Software Engineering undergraduate at the University of Westminster (IIT), on the Dean's List and the IIT Achiever's Award Scholarship. Co-founder of Opti5 Labs (20+ international SME clients) and product owner of YarnOS. Built OptiLearn, featured by Google DeepMind as one of 22 projects from 1,600+ submissions, and OptiConvo, Beyond Presence Track winner at the Cursor Colombo Buildathon and IIT National Gold 2026. Open-source contributor to QuantLib, Kubernetes and Ollama.";

/** The two PDF letters, linked from the Dean's List and scholarship achievements, education and /cv. */
export const letters = {
  deansList: { href: "/docs/deans-list.pdf", label: "Letter (PDF)", name: "Dean's List letter (PDF)" },
  scholarship: { href: "/docs/scholarship-letter.pdf", label: "Letter (PDF)", name: "Scholarship letter (PDF)" },
};

/** Contact (Hermes): two columns of details, one form, and the inline calendar. */
export const contact = {
  personal: {
    heading: "Personal",
    email: "chanitha.abey22@gmail.com",
    phone: { label: "+94 76 154 6974", href: "tel:+94761546974" },
  },
  projects: {
    heading: "Build something together",
    email: "chanitha@opti5labs.com",
    site: { label: "opti5labs.com", href: "https://opti5labs.com" },
  },
  /** cal.com event path: the 30-minute call opens directly, with no event-type picker. */
  calLink: "chanitha/30min",
};

/** Section ids and titles. No eyebrows and no taglines (BRIEF-v2 2.3). */
export const sections = {
  about: { id: "about", title: "About" },
  achievements: { id: "achievements", title: "Achievements" },
  projects: { id: "projects", title: "Projects" },
  experience: { id: "experience", title: "Experience" },
  education: { id: "education", title: "Education" },
  skills: { id: "skills", title: "Skills" },
  contact: { id: "contact", title: "Contact" },
} as const;

export const navLinks = [
  { id: "about", label: "About" },
  { id: "achievements", label: "Achievements" },
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
] as const;
