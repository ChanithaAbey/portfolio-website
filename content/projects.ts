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
  cover: ProjectImage;
  figures: ProjectImage[];
  cvLine: string;
};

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
      "Offline-first, multilingual adaptive learning platform for refugee and struggling classrooms, running on one teacher laptop.",
    result:
      "Featured by Google DeepMind; under $200 per student against a UNHCR baseline of $1,051.",
    stack: ["Python", "FastAPI", "SQLite", "FAISS", "Gemma 4", "Ollama", "Whisper", "React", "Electron", "Unsloth"],
    links: [
      { label: "Code", href: "https://github.com/Ilakiancs/OptiLearn" },
      {
        label: "Write-up",
        href: "https://www.kaggle.com/competitions/gemma-4-good-hackathon/writeups/new-writeup-1776974818404",
      },
    ],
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
    slug: "opticonvo",
    name: "OptiConvo",
    meta: "Co-builder · 2026 · Team of 3 · Opti5 Labs",
    role: "Co-builder",
    year: "2026",
    dates: "May 2026",
    team: "Team of 3 · Opti5 Labs",
    description:
      "Real-time conversation simulator: practise interviews, pitches and sales calls against 14 personas on a live photorealistic avatar.",
    result: "1st, Beyond Presence Track, Cursor Colombo Buildathon (500+ participants); 30+ languages.",
    stack: ["Next.js", "TypeScript", "Fastify", "Supabase", "Gemini 2.5 Flash", "ElevenLabs", "LiveKit"],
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
    ],
    cvLine:
      "Real-time conversation simulator with 14 personas on a live avatar in 30+ languages; 1st, Beyond Presence Track, Cursor Colombo Buildathon.",
  },
  {
    slug: "yarnos",
    name: "YarnOS",
    meta: "Co-founder & product owner · 2026 · Team of 5",
    role: "Co-founder and product owner",
    year: "2026",
    dates: "Sep 2026 to present",
    team: "Team of 5 · Opti5 Labs",
    description:
      "AI quality assurance for textile and apparel factories that closes the loop from defect to confirmed fix.",
    result:
      "Discovery with MAS Holdings (Unichela), Velona Group and Threadworks; single-machine pilot targeted for April 2027.",
    stack: ["Computer vision", "Offline-first", "Multilingual alerts (English, Sinhala, Tamil)"],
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
    figures: [],
    cvLine:
      "AI quality assurance for apparel factories; discovery with MAS Holdings (Unichela), Velona Group and Threadworks; pilot targeted for April 2027.",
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
      "Multi-agent debugging platform that reproduces bugs in a sandbox and races AI fixes against the repo's own tests.",
    result:
      "A deterministic verifier picks the winning fix, not model confidence; about 480 pytest tests.",
    stack: ["Python", "FastAPI", "Docker", "gVisor", "IBM Granite", "Next.js", "TypeScript", "AWS EC2"],
    links: [
      { label: "Code", href: "https://github.com/Opti5-Labs/medusa" },
      { label: "Demo", href: "https://lablab.build/ai-hackathons/ibm-bob-2-hackathon/opti5-labs/medusa" },
    ],
    cover: {
      src: "/images/projects/medusa.jpg",
      width: 1280,
      height: 641,
      alt: "Medusa landing page reading Clarity for your code, confidence in every fix, beside light and dark mock-ups of the app.",
      caption: "Medusa, landing page",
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
    name: "QuantLib fix",
    meta: "Open source · 2026 · C++",
    role: "Contributor",
    year: "2026",
    dates: "Aug 2026",
    team: "Open source · C++ · PR #2739",
    description:
      "Fixed the Ju quadratic American option engine returning NaN at a zero risk-free rate.",
    result:
      "Four simultaneous 0/0 divisions rewritten as their finite limit; all 1,452 test cases pass and other results stay bit-identical.",
    stack: ["C++"],
    links: [{ label: "PR", href: "https://github.com/lballabio/QuantLib/pull/2739" }],
    cover: {
      src: "/images/projects/quantlib.png",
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

export type SmallBuild = { name: string; line: string; href?: string; links?: { label: string; href?: string; todo?: string }[] };

export const smallBuilds: SmallBuild[] = [
  {
    name: "ICC T20 World Cup 2026 Predictor",
    line: "Picked the winner, 3 of 4 semi-finalists, 7 of 8 Super 8 teams and 73% of group-stage results.",
    href: "https://github.com/ChanithaAbey/ICC-Mens-T20-World-Cup-Predictor",
  },
  {
    name: "GymBro",
    line: "Computer-vision bicep-curl form analysis with YOLOv8 pose, OpenCV and XGBoost; 91% accuracy on 380+ reps across 4 camera angles.",
    href: "https://github.com/ChanithaAbey/GymBro",
  },
  {
    name: "AI Agent for Stock Analysis",
    line: "A year of price data for 10,000+ equities linked to news, with LLaMA 3 Buy/Sell/Hold summaries.",
    href: "https://github.com/ChanithaAbey/AI-Agent-for-Stock-Prediction",
  },
  {
    name: "Other open source",
    line: "Ollama: fixed the app UI discarding settings the client did not send. Kubernetes docs: fixed a misspelled topology.kubernetes.io/zone label. Apache Arrow: GH-20395, [R] Allow all cast options to be specified (PR #55839).",
    links: [
      { label: "Ollama PR", href: "https://github.com/ollama/ollama/pull/17880" },
      { label: "Kubernetes PR", href: "https://github.com/kubernetes/website/pull/57081" },
      // TODO(chanitha): confirm the Apache Arrow PR status and link.
      { label: "Arrow PR #55839", todo: "link to confirm" },
    ],
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
