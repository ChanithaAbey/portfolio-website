export type ProjectLink = { label: "Code" | "Live" | "Write-up" | "Demo" | "PR"; href: string };

export type ProjectImage = {
  /** Path under /public. */
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
  /** Screenshots that show a human or photorealistic face get duotone instead of dither. */
  hasFace?: boolean;
};

export type Project = {
  slug: string;
  name: string;
  meta: string;
  role: string;
  year: string;
  dates: string;
  team: string;
  description: string;
  result: string;
  stack: string[];
  links: ProjectLink[];
  cardLinks?: ProjectLink[];
  cover: ProjectImage;
  figures: ProjectImage[];
  cvLine: string;
};

const optilearnCode: ProjectLink = { label: "Code", href: "https://github.com/Ilakiancs/OptiLearn" };

/** In the order the labyrinth reveals them (BRIEF-v2 section 8), also used by /cv. */
export const projects: Project[] = [
  {
    slug: "optilearn",
    name: "OptiLearn",
    meta: "Team leader · 2026 · Team of 3 · Opti5 Labs",
    role: "Team leader",
    year: "2026",
    dates: "Apr 2026 to present",
    team: "Team of 3 · Opti5 Labs · non-profit",
    description:
      "One teacher laptop runs AI tutoring, live translation and quizzes offline for refugee and low-connectivity classrooms.",
    result:
      "Featured by Google DeepMind as one of 22 projects selected from 1,600+ submissions.",
    stack: ["Python", "FastAPI", "SQLite", "FAISS", "Gemma 4", "Ollama", "Whisper", "PaddleOCR", "zeroconf", "dnslib", "cryptography", "langdetect", "React 18", "Vite", "Workbox PWA", "TanStack Query v5", "Electron", "Unsloth QLoRA"],
    links: [
      optilearnCode,
      {
        label: "Write-up",
        href: "https://www.kaggle.com/competitions/gemma-4-good-hackathon/writeups/new-writeup-1776974818404",
      },
    ],
    cardLinks: [optilearnCode, { label: "Live", href: "https://opti-learn.com/" }],
    cover: {
      src: "/images/projects/optilearn.jpg",
      width: 1280,
      height: 719,
      alt: "OptiLearn's Translate and Learn screen: an English passage on photosynthesis, the AI tutor's answer and a Tamil translation side by side.",
      caption: "OptiLearn, Translate and Learn",
    },
    figures: [
      {
        src: "/images/projects/optilearn-2.jpg",
        width: 1280,
        height: 719,
        alt: "Teacher dashboard screen titled Connect Students to OptiLearn, with a QR code, a local network address and an optilearn.local address.",
        caption: "LAN-first enrolment: QR code and mDNS address",
      },
      {
        src: "/images/projects/optilearn-3.jpg",
        width: 1280,
        height: 719,
        alt: "Teacher dashboard Manage Users screen with forms to add teachers and students, each student with a grade level and language.",
        caption: "Teacher dashboard, managing users offline",
      },
    ],
    cvLine:
      "Offline-first multilingual learning platform for refugee classrooms; featured by Google DeepMind; under $200 per student against a UNHCR baseline of $1,051.",
  },
  {
    slug: "yarnos",
    name: "YarnOS",
    meta: "Co-founder, team leader and product owner · 2026 to present · Team of 5",
    role: "Co-founder, team leader and product owner",
    year: "2026",
    dates: "Sep 2026 to present (ongoing)",
    team: "Team of 5 · Opti5 Labs",
    description:
      "Quality assurance and operating system for the apparel manufacturing industry, powered by physical AI and computer vision.",
    result:
      "Ongoing project. Discovery with MAS Holdings (Unichela), Velona Group and Threadworks; single-machine pilot targeted for April 2027.",
    stack: [
      "Raspberry Pi 5",
      "Hailo-8L AI HAT+ (13 TOPS)",
      "ESP32 (ESP-IDF)",
      "HailoRT",
      "ONNX Runtime",
      "PyTorch",
      "YOLOX-Nano",
      "PatchCore",
      "FastAPI",
      "PostgreSQL",
      "Next.js 16",
    ],
    links: [{ label: "Live", href: "https://yarn-os.com" }],
    cover: {
      // TODO(chanitha): a clean product screenshot would make a better cover than the stand photo.
      src: "/images/projects/yarnos.jpg",
      width: 1280,
      height: 720,
      alt: "A YarnOS exhibition stand: two screens showing the YarnOS dashboard and a roll-up banner with a QR code.",
      caption: "YarnOS on display",
      hasFace: true,
    },
    figures: [
      {
        src: "/images/projects/yarnos-2.webp",
        width: 2559,
        height: 1438,
        alt: "YarnOS factory overview for Nilmani Apparel: KPI cards, a floor map of knitting, garment and finishing areas, and an open alerts panel.",
        caption: "Factory floor overview",
      },
      {
        src: "/images/projects/yarnos-3.webp",
        width: 2559,
        height: 1438,
        alt: "YarnOS rules and capabilities screen in Sinhala, with feature cards and toggles for what the system can do.",
        caption: "Factory rules, in Sinhala",
      },
      {
        src: "/images/projects/yarnos-4.webp",
        width: 2559,
        height: 1438,
        alt: "YarnOS 3D stations view in Tamil, showing a circular knitting machine with labelled vision head, control box and site server.",
        caption: "3D knitting station, in Tamil",
      },
    ],
    cvLine:
      "AI quality assurance for apparel factories; discovery with MAS Holdings (Unichela), Velona Group and Threadworks; pilot targeted for April 2027.",
  },
  {
    slug: "opticonvo",
    name: "OptiConvo",
    meta: "Co-builder · 2026 · Team of 3 · Opti5 Labs",
    role: "Co-builder",
    year: "2026",
    dates: "May 2026",
    team: "Team of 3 · Opti5 Labs",
    description:
      "Practise interviews, pitches and difficult conversations with 14 lifelike AI personas that speak and react in real time.",
    result: "Built in 24 hours. Beyond Presence track winner at Cursor Colombo (500+ participants); voice and text in 30+ languages.",
    stack: ["Next.js 14", "React", "TypeScript", "Tailwind CSS", "Zustand", "Fastify", "Supabase", "Gemini 2.5 Flash", "ElevenLabs", "Beyond Presence", "LiveKit", "Vercel", "Railway"],
    links: [{ label: "Code", href: "https://github.com/Ilakiancs/OptiConvo" }],
    cover: {
      src: "/images/projects/opticonvo.jpg",
      width: 1280,
      height: 702,
      alt: "OptiConvo session: a photorealistic avatar on the left, the conversation transcript in the middle and personality sliders for mood, formality, hostility, empathy and sassiness on the right.",
      caption: "OptiConvo, a live session with personality sliders",
      hasFace: true,
    },
    figures: [
      {
        src: "/images/projects/opticonvo-2.jpg",
        width: 1280,
        height: 702,
        alt: "OptiConvo landing page headed Practice conversations that scare you most, listing 14 AI personas and 30+ languages.",
        caption: "OptiConvo, landing page",
        hasFace: true,
      },
      {
        src: "/images/projects/opticonvo-3.webp",
        width: 2037,
        height: 1320,
        alt: "OptiConvo live session with The VC avatar on the left, an empty conversation pane in the middle and personality sliders with a context box on the right.",
        caption: "A live session with The VC",
        hasFace: true,
      },
      {
        src: "/images/projects/opticonvo-4.webp",
        width: 2015,
        height: 1320,
        alt: "OptiConvo dashboard grid of personas to practise with, each card with a Start session button.",
        caption: "Choose a persona",
      },
    ],
    cvLine:
      "Real-time conversation simulator with 14 personas on a live avatar in 30+ languages; 1st, Beyond Presence Track, Cursor Colombo Buildathon.",
  },
  {
    slug: "medusa",
    name: "Medusa",
    meta: "Co-builder · 2026 · Team of 3 · IBM Bob 2.0 Hackathon",
    role: "Co-builder",
    year: "2026",
    dates: "Sep 2026 · 48 hours",
    team: "Team of 3 · IBM Bob 2.0 Hackathon",
    description:
      "Upload a repo, reproduce its bugs in a sandbox and compare AI fixes against the project's own tests.",
    result:
      "Built in 48 hours at the IBM Bob 2.0 Hackathon. Deployed on AWS, with about 480 tests across 30 modules.",
    stack: ["Python", "FastAPI", "Docker", "gVisor", "IBM Bob", "IBM Granite", "Next.js 16", "React 19", "TypeScript", "Tailwind CSS 4", "AWS EC2", "nginx", "GitHub Actions"],
    links: [
      { label: "Code", href: "https://github.com/Opti5-Labs/medusa" },
      { label: "Demo", href: "https://lablab.build/ai-hackathons/ibm-bob-2-hackathon/opti5-labs/medusa" },
    ],
    cover: {
      src: "/images/projects/medusa-4.webp",
      width: 2559,
      height: 1438,
      alt: "Medusa home page: Clarity for your code, confidence in every fix, with a repository field, Link a repository and Upload a zip, and a Try the OptiLearn demo card.",
      caption: "Home page",
    },
    figures: [
      {
        src: "/images/projects/medusa-2.jpg",
        width: 501,
        height: 800,
        alt: "Medusa investigation view showing four candidate fixes side by side, each with tests passed, regressions and its diff.",
        caption: "The fix race: four candidates, ranked by tests",
      },
      {
        src: "/images/projects/medusa-3.jpg",
        width: 507,
        height: 800,
        alt: "Medusa architecture view with a generated component diagram, the detected technology stack and a list of components.",
        caption: "Static architecture mapper output",
      },
    ],
    cvLine:
      "Multi-agent debugging platform built in 48 hours: reproduces bugs in a sandbox and races AI fixes against the repo's tests; about 480 pytest tests.",
  },
  {
    slug: "quantlib",
    name: "QuantLib Fix",
    meta: "Open source · 2026 · C++",
    role: "Contributor",
    year: "2026",
    dates: "Aug 2026",
    team: "Open source · C++ · PR #2739",
    description:
      "Fixed two bugs in QuantLib's American option pricing engine, including a failure at zero interest rates.",
    result:
      "Merged as PR #2739 after maintainer review. All 1,452 test cases and 13,505 assertions passed.",
    stack: ["C++"],
    links: [{ label: "PR", href: "https://github.com/lballabio/QuantLib/pull/2739" }],
    cover: {
      src: "/images/projects/quantlib.webp",
      width: 2559,
      height: 1357,
      alt: "The merged GitHub pull request #2739, Fix NaN from JuQuadraticApproximationEngine at zero risk-free rate, in the QuantLib repository.",
      caption: "QuantLib PR #2739, merged",
    },
    figures: [],
    cvLine:
      "Fixed NaN at a zero risk-free rate in the Ju quadratic American option engine; all 1,452 test cases pass (PR #2739).",
  },
];

/**
 * The prints around each project in the labyrinth: four per project, two
 * either side of its panel. The wide -800 banners lead where a project has
 * one. A null is an empty print, kept until a photo is chosen.
 */
const BANNERS: Record<string, ProjectImage> = {
  optilearn: {
    src: "/images/projects/optilearn-800.webp",
    width: 800,
    height: 450,
    alt: "OptiLearn banner: the OptiLearn wordmark over photographs of refugee classrooms, with the student app and a Tamil lesson in front.",
    caption: "OptiLearn, the student space and a lesson",
  },
  medusa: {
    src: "/images/projects/medusa-800.webp",
    width: 800,
    height: 450,
    alt: "Medusa banner reading Clarity for your code, confidence in every fix, with light and dark views of the app, built with IBM Bob and Granite.",
    caption: "Medusa, built with IBM Bob and Granite",
  },
};

const EXTRA: Record<string, ProjectImage[]> = {
  opticonvo: [
    {
      src: "/images/cursor-pitch.jpg",
      width: 1280,
      height: 852,
      alt: "Two presenters on the Cursor Colombo Buildathon stage with OptiConvo's photorealistic avatar on the large screen behind them.",
      caption: "Pitching OptiConvo at the Cursor Colombo Buildathon",
    },
  ],
};

export const WALL_PRINTS = 4;

export function wallOf(p: Project): (ProjectImage | null)[] {
  const banner = BANNERS[p.slug];
  const prints: (ProjectImage | null)[] = [...(banner ? [banner] : []), p.cover, ...p.figures, ...(EXTRA[p.slug] ?? [])].slice(0, WALL_PRINTS);
  while (prints.length < WALL_PRINTS) prints.push(null);
  return prints;
}

export type OtherProject = {
  name: string;
  line: string;
  /** A small mono line: year, role, stack. */
  meta?: string;
  href?: string;
  links?: { label: string; href?: string; todo?: string }[];
  /** The site itself: shown in the labyrinth, left off the CV. */
  self?: boolean;
};

/** Other projects: the grid at the end of the labyrinth, also listed on /cv. */
export const otherProjects: OtherProject[] = [
  {
    name: "ICC T20 World Cup 2026 Predictor",
    meta: "2026 · Python · ML",
    line: "Picked the winner, 3 of 4 semi-finalists, 7 of 8 Super 8 teams and 73% of group-stage results.",
    href: "https://github.com/ChanithaAbey/ICC-Mens-T20-World-Cup-Predictor",
  },
  {
    name: "GymBro",
    meta: "Computer vision · XGBoost",
    line: "Bicep-curl form analysis with YOLOv8 pose and OpenCV: 91% accuracy on 380+ reps across 4 camera angles.",
    href: "https://github.com/ChanithaAbey/GymBro",
  },
  {
    name: "AI Agent for Stock Analysis",
    meta: "LLaMA 3 · Python",
    line: "A year of prices for 10,000+ equities linked to the news, with Buy, Sell or Hold summaries.",
    href: "https://github.com/ChanithaAbey/AI-Agent-for-Stock-Prediction",
  },
  {
    name: "Open source",
    meta: "Ollama · Kubernetes · Apache Arrow",
    line: "Ollama: settings the app discarded. Kubernetes docs: a misspelt zone label. Arrow: every cast option in R.",
    links: [
      { label: "Ollama PR", href: "https://github.com/ollama/ollama/pull/17880" },
      { label: "Kubernetes PR", href: "https://github.com/kubernetes/website/pull/57081" },
      { label: "Arrow PR #55839", href: "https://github.com/apache/arrow/pull/55839" },
    ],
  },
  {
    name: "Breast Cancer Detection",
    meta: "2025 · scikit-learn",
    line: "Logistic regression that classifies tumours as malignant or benign from 30 diagnostic features.",
    href: "https://github.com/ChanithaAbey/Breast_Cancer_Detection_ML",
  },
  {
    name: "TopGun Infinite",
    meta: "2025 · Python · Pygame",
    line: "A retro aerial shooter: dodge the missiles, three difficulty levels, sound effects and a saved high score.",
    href: "https://github.com/ChanithaAbey/TopGun-Infinite-Game",
  },
  {
    name: "EcoLoop",
    meta: "Team leader · SDG 12",
    line: "A student platform for responsible consumption at IIT and Westminster: guides, campus events and an action impact simulator.",
  },
  {
    name: "CryoSync",
    meta: "Team leader · 2025 · AI and IoT prototype",
    line: "Smart supermarket refrigeration: food classification, expiry prediction, zoned climate control and self-diagnostics.",
  },
  {
    name: "Enterprise Food Delivery App",
    meta: "Java · Spring Boot",
    line: "A REST API for orders and courier dispatch: polymorphic delivery fees, enforced order rules, Swagger docs and JUnit tests.",
  },
  {
    name: "Flight Data Analysis and Visualisation",
    meta: "Python · data visualisation",
    line: "Reads flight departure files and reports totals, airline counts, delays and destinations, with hourly histograms.",
  },
  {
    name: "War Game",
    meta: "Python",
    line: "The two-player card game: a shuffled 52-card deck, battles, wars on a tie, until one player holds every card.",
  },
  {
    name: "This portfolio",
    meta: "Next.js · three.js · GSAP",
    line: "You are standing in it. Daedalus signed his walls, so: designed and built, every corridor, solely by Chanitha Abeygunawardena.",
    self: true,
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
