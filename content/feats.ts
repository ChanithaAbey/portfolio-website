export type Evidence = { file: string; label: string };

export type Feat = {
  id: string;
  /** Display figure. `countTo` drives the count-up; the final string is always `figure`. */
  figure: string;
  countTo?: { value: number; prefix?: string; suffix?: string; format?: "plain" | "comma" };
  statement: string;
  source: string;
  details: string;
  /** Photo id from content/photos.ts shown in the details panel (only if consented). */
  photo?: string;
  /** Extra proof that opens in the lightbox (documents and screenshots, not people). */
  evidence?: Evidence[];
  /** One line used on /cv Highlights. */
  cvLine: string;
};

export const feats: Feat[] = [
  {
    id: "deepmind",
    figure: "22 / 1,600+",
    statement: "OptiLearn featured by Google DeepMind in the Awesome Gemma repository.",
    source: "Google DeepMind · 2026",
    details:
      "Approved by Google AI researcher Maarten Grootendorst; one of 22 projects selected from 1,600+ submissions.",
    cvLine:
      "OptiLearn featured by Google DeepMind in the Awesome Gemma repository, one of 22 projects from 1,600+ submissions (2026).",
  },
  {
    id: "ieeextreme",
    figure: "#1",
    countTo: { value: 1, prefix: "#" },
    statement: "Ranked 1st in Sri Lanka and 62nd globally at IEEEXtreme 18.0, aged 15.",
    source: "IEEE · Nov 2024",
    details:
      "Team CipherX, 8,000+ teams and 19,500+ participants in a 24-hour programming competition. The team was later ruled ineligible under the competition's minimum age rule; IIT presented its Excellence Award in recognition of the original result.",
    photo: "ieeextreme-award",
    evidence: [
      { file: "/images/ieeextreme-ranking.png", label: "Original ranking" },
      { file: "/images/ieeextreme-certificate.jpg", label: "IIT Excellence Award certificate" },
    ],
    cvLine:
      "1st in Sri Lanka and 62nd globally at IEEEXtreme 18.0, aged 15 (Team CipherX, 8,000+ teams, Nov 2024).",
  },
  {
    id: "cursor",
    figure: "1st",
    countTo: { value: 1, suffix: "st" },
    statement: "Won the Beyond Presence Track at the Cursor Colombo 24-hour Buildathon.",
    source: "Cursor · May 2026",
    details:
      "500+ selected participants; pitched OptiConvo to 30+ judges including executives from Microsoft, AWS, Oracle, BlackRock and NVIDIA. Gold medals and USD 5,000+ in credits and prizes. Later earned the IIT Excellence Award 2026 (National Gold).",
    photo: "cursor-team",
    evidence: [{ file: "/images/cursor-medal.jpg", label: "Buildathon medals" }],
    cvLine:
      "1st, Beyond Presence Track, Cursor Colombo 24-hour Buildathon, 500+ participants (May 2026).",
  },
  {
    id: "seamo",
    figure: "121st",
    countTo: { value: 121, suffix: "st" },
    statement: "Of 50,000+ competitors from 22 countries at SEAMO X 2021 (4th in Sri Lanka).",
    source: "SEAMO · 2020-2021",
    details:
      "Merit Award, SEAMO X Champions Division 2021. Bronze medal at SEAMO 2020 (9th in Sri Lanka). Trained at the University of Colombo olympiad programme; also competed in the Thailand International Mathematical Olympiad.",
    photo: "seamo-medal",
    evidence: [
      { file: "/images/seamo-merit-certificate.jpg", label: "SEAMO X Merit certificate" },
      { file: "/images/seamo-certificates.jpg", label: "SEAMO bronze certificate and medals" },
    ],
    cvLine:
      "121st of 50,000+ at SEAMO X 2021 (4th in Sri Lanka); bronze at SEAMO 2020 (9th in Sri Lanka).",
  },
  {
    id: "iit-excellence",
    figure: "2×",
    countTo: { value: 2, suffix: "×" },
    statement: "Consecutive IIT Excellence Awards, 2025 and 2026.",
    source: "IIT · 2025, 2026",
    details: "2025 for IEEEXtreme 18.0; 2026 National Gold in Competitions for OptiConvo.",
    photo: "iit-excellence-2026",
    cvLine: "Consecutive IIT Excellence Awards, 2025 (IEEEXtreme 18.0) and 2026 (National Gold, OptiConvo).",
  },
  {
    id: "edexcel",
    figure: "7 A*",
    countTo: { value: 7, suffix: " A*" },
    statement: "Pearson Edexcel International GCSE, six Grade 9s and one Grade 8.",
    source: "Pearson Edexcel · 2024",
    details:
      "Seven subject distinction awards, a High Achiever Academic Scholarship, and the Lyceum Gold Award for Academic Excellence (ten gold medals).",
    photo: "edexcel-ceremony",
    cvLine: "7 A* at Pearson Edexcel International GCSE (six Grade 9s, one Grade 8), 2024.",
  },
];

export const featsAlso = {
  text: "Also: Dean's List, School of Computing (2025/26) and the IIT Achiever's Award Scholarship.",
};

/** Feats archive plate, in display order. Only consented photos render. */
export const archivePlate = [
  "seamo-stage-2020",
  "trophies",
  "edexcel-ceremony",
  "cursor-team",
  "iit-excellence-2026",
  "ieeextreme-award",
];
