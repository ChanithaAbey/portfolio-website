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

/** The hero rotates through these phrases. A static copy is given to screen readers. */
export const heroLines = [
  "Mathematical Olympiad Medallist",
  "IIT Achiever's Scholar",
  "Engineering Undergraduate",
  "Co-founder of Opti5 Labs",
  "Software Engineer",
  "Open Source Contributor",
  "Data Scientist",
  "Competitive Programmer",
  "Computer Engineer",
  "Builder",
  "Designer",
];

export const undergraduateRole = "Software Engineering Undergraduate";

export const seo = {
  title: "Chanitha Abeygunawardena · Software Engineer, Opti5 Labs",
  /** og:title and twitter:title on the home page: what a link preview shows above the card. */
  shareTitle: "Chanitha Abeygunawardena Portfolio",
  description:
    "Sri Lankan software engineer who began university at sixteen. Opti5 Labs co-founder, Mathematical Olympiad medallist, and builder of DeepMind-featured OptiLearn.",
};

export const sameAs: string[] = [profile.links.linkedin, profile.links.github];

export const profileFacts = {
  middleName: "Disas",
  nationality: "Sri Lanka",
  description:
    "Chanitha Abeygunawardena is a Sri Lankan software engineer who began university at sixteen, co-founded Opti5 Labs, earned a Mathematical Olympiad medal and built DeepMind-featured OptiLearn.",
  dateCreated: "2026-12-13",
  // Update by hand when the profile content changes.
  dateModified: "2026-12-14",
};

/** About (Athena). The lead sits on a cobalt panel; the columns sit around the statue. */
export const about = {
  lead: "Chanitha Abeygunawardena is a Sri Lankan software engineer and second-year BEng (Hons) Software Engineering undergraduate at the University of Westminster (IIT). He started at sixteen on the IIT Achiever’s Scholarship, co-founded Opti5 Labs, earned a Mathematical Olympiad medal and became the youngest Vice Chairperson in the history of IEEE at IIT.",
  columns: [
    {
      heading: "Studying",
      body: "Second-year BEng (Hons) Software Engineering undergraduate at the University of Westminster affiliated with IIT Sri Lanka. Started the degree at sixteen on the IIT Achiever’s Award and Scholarship.",
    },
    {
      heading: "Building",
      body: "Co-founder of Opti5 Labs, building custom software for 20+ international SMEs and developing products in-house. Its flagship product, YarnOS, was shaped by discovery with MAS Holdings and Velona Group. Other in-house products earned a Google DeepMind feature and a Cursor Colombo Buildathon track win.",
    },
    {
      heading: "Contributing",
      body: "Open-source contributor to QuantLib, Kubernetes, Apache Arrow and Ollama. Authored a fix for two American option pricing bugs, including one at zero interest rates. The fix passed all 1,452 test cases and was merged into a major quantitative finance library.",
    },
    {
      heading: "Leading",
      body: "Youngest Vice Chairperson in the history of IEEE at IIT. Led cross-functional teams of 70+, secured industry partners and helped run national events that reached 2,500+ participants across robotics and computing. Previously led school fundraisers for Apeksha and Little Hearts.",
    },
  ],
};

export const cvTagline = `International Olympiad Medallist and IIT Achiever's Scholar · Co-founder of Opti5 Labs · ${undergraduateRole}`;

export const cvSummary =
  "International Olympiad Medallist and 1st in Sri Lanka at IEEEXtreme 18.0. Second-year BEng (Hons) Software Engineering undergraduate at the University of Westminster (IIT), on the Dean's List and the IIT Achiever's Award Scholarship. Co-founder of Opti5 Labs (20+ international SME clients) and product owner of YarnOS. Built OptiLearn, featured by Google DeepMind as one of 22 projects from 1,600+ submissions, and OptiConvo, Beyond Presence Track winner at the Cursor Colombo Buildathon and IIT National Gold 2026. Open-source contributor to QuantLib, Kubernetes and Ollama.";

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
