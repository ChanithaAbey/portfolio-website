// Single source of truth for identity and contact. No phone number and no referee details,
// anywhere on the site: visitors write by email, the form or a booked call.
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

/** Shared by the hero and the /cv tagline, so the two always agree. */
const medallist = "Mathematical Olympiad Medallist";
const scholar = "IIT Achiever's Scholar";
const cofounder = "Co-founder of Opti5 Labs";

/** The open-source projects, as About and the /cv summary name them. */
const openSource = "QuantLib, Kubernetes, Apache Arrow and Ollama";

/** The hero rotates through these phrases. A static copy is given to screen readers. */
export const heroLines = [
  medallist,
  scholar,
  "Engineering Undergraduate",
  cofounder,
  "Software Engineer",
  "Open Source Contributor",
  "Data Scientist",
  "Competitive Programmer",
  "Computer Engineer",
  "Builder",
  "Designer",
];

export const undergraduateRole = "Software Engineering Undergraduate";

/** For structured data only: his roles, and his fields ahead of the skills in content/skills.ts. */
export const jobTitles = ["Co-founder, Opti5 Labs", undergraduateRole];
export const fields = [
  "Software engineering",
  "Artificial intelligence",
  "Machine learning",
  "Open source software",
  "Competitive programming",
  "Mathematics",
];

export const seo = {
  title: "Chanitha Abeygunawardena · Software Engineer, Opti5 Labs",
  /** og:title and twitter:title on the home page: what a link preview shows above the card. */
  shareTitle: "Chanitha Abeygunawardena Portfolio",
  description:
    "Sri Lankan software engineer, Mathematical Olympiad medallist and Opti5 Labs co-founder. Began university at sixteen and led the DeepMind-featured OptiLearn.",
};

export const sameAs: string[] = [profile.links.linkedin, profile.links.github];

/** Who he is and what he has won, in About. The first also describes him to search engines and AI assistants. */
const whoHeIs =
  "Chanitha Abeygunawardena is a Sri Lankan engineer, Mathematical Olympiad medallist, competitive programmer, and co-founder of Opti5 Labs. He builds software, AI and machine learning systems, and began university at sixteen on a scholarship.";
const wins =
  "At fifteen, he and his team ranked 1st in Sri Lanka at IEEEXtreme 18.0, earning an IIT Excellence Award. He led OptiLearn, featured by Google DeepMind, won a track at the Cursor Colombo Buildathon, and has contributions merged into major open-source repositories like QuantLib and Kubernetes.";

export const profileFacts = {
  middleName: "Disas",
  nationality: "Sri Lanka",
  description: whoHeIs,
  dateCreated: "2026-12-13",
  // Update by hand when the profile content changes.
  dateModified: "2026-12-23",
};

/** About (Athena). The quote sits on a cobalt panel, the summary under the two panels; the columns sit around the statue. */
export const about = {
  quote:
    "I’m a builder with a passion for problem-solving. I love figuring out how complex systems work, bringing together passionate communities, and proving doubters wrong.",
  summary: [whoHeIs, wins],
  columns: [
    {
      heading: "Studying",
      body: "Second-year BEng (Hons) Software Engineering undergraduate at the University of Westminster affiliated with IIT Sri Lanka. Started at sixteen on the IIT Achiever’s Award and Scholarship, after a Foundation Certificate with Distinction, and made the Dean’s List in first year. Studying algorithms, object-oriented programming, machine learning and databases. At Lyceum International School, earned 7\u00a0A* in Pearson Edexcel IGCSEs, Gold Awards for Academic Excellence and an academic scholarship. Also a Student Leader, House Prefect, competitive swimmer, scout and guitarist.",
    },
    {
      heading: "Building",
      body: "Co-founder of Opti5 Labs, building custom software for 20+ international SMEs and developing products in-house. Its flagship product, YarnOS, was shaped by discovery with MAS Holdings and Velona Group. Other builds include edge-computing learning systems for refugee and low-connectivity classrooms, AI agents for stock prediction and analysis, computer vision that analyses exercise biomechanics, machine learning prediction systems, and dashboards for national competitions.",
    },
    {
      heading: "Contributing",
      body: `Open-source contributor to ${openSource}. Authored a fix for two American option pricing bugs, including one at zero interest rates. The fix passed all 1,452 test cases and was merged into a major quantitative finance library.`,
    },
    {
      heading: "Leading",
      body: "Youngest Vice Chairperson in the history of IEEE at IIT. Led cross-functional teams of 70+, secured industry partners and helped run national events that reached 2,500+ participants across robotics and computing. Previously led school fundraisers for charities and organisations including the Little Hearts Foundation and Apeksha Cancer Hospital.",
    },
  ],
};

export const cvTagline = `${medallist} and ${scholar} · ${cofounder} · ${undergraduateRole}`;

export const cvSummary =
  `${medallist}, and 1st in Sri Lanka at IEEEXtreme 18.0, though the team was later ruled ineligible under the minimum age rule. Second-year BEng (Hons) Software Engineering undergraduate at the University of Westminster (IIT), on the Dean's List and the IIT Achiever's Award and Scholarship. Co-founder of Opti5 Labs (20+ international SME clients) and product owner of YarnOS. Built OptiLearn, featured by Google DeepMind as one of 22 projects from 1,600+ submissions, and OptiConvo, Beyond Presence Track winner at the Cursor Colombo Buildathon and IIT National Gold 2026. Open-source contributor to ${openSource}.`;

/** Contact (Hermes): two columns of details, one form, and the inline calendar. */
export const contact = {
  personal: {
    heading: "Personal",
    email: "chanitha.abey22@gmail.com",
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
