import { letters } from "./profile";

/**
 * Achievements (Nike), in display order. Shared by the home page and /cv.
 * Ranges use "to", never a dash.
 */
export type Feat = {
  id: string;
  /**
   * Short display figure, only where it explains itself (a count, a grade).
   * Ranks are not used: without one, the award name is the heading, worded as on the CV.
   */
  numeral?: string;
  title: string;
  /** Organisation and team line, set in mono. */
  meta: string;
  date: string;
  bullets: string[];
  letter?: { href: string; label: string };
  /** One line for /cv Highlights. */
  cvLine: string;
};

export const feats: Feat[] = [
  {
    id: "seamo",
    title: "Southeast Asian Mathematical Olympiad (SEAMO): Sri Lanka National Cohort",
    meta: "Merit Award, SEAMO X Champions Division 2021 | Bronze Medal, SEAMO 2020",
    date: "Oct 2020 to Jan 2021",
    bullets: [
      "Selected for the Sri Lanka national cohort at SEAMO X 2021, ranking 4th in Sri Lanka and 121st internationally among 50,000+ competitors from 22 countries.",
      "Won a bronze medal at SEAMO 2020 after school-level rounds and national heats, ranking 9th in Sri Lanka.",
      "Trained at the University of Colombo (2019 to 2020) in an olympiad programme for SEAMO, TIMO and the IMO sponsored by SLOMF, and competed in the Thailand International Mathematical Olympiad.",
    ],
    cvLine:
      "SEAMO X 2021, Sri Lanka national cohort: 4th in Sri Lanka and 121st of 50,000+ competitors from 22 countries; bronze medal at SEAMO 2020 (9th in Sri Lanka).",
  },
  {
    id: "ieeextreme",
    title: "IIT Excellence Award 2025: IEEEXtreme 18.0",
    meta: "Team CipherX | National Rank: 1 | Global Rank: 62",
    date: "Nov 2024",
    bullets: [
      "Ranked 1st in Sri Lanka and 62nd globally among 19,500+ participants and 8,000+ teams in IEEE's 24-hour global programming competition, as one of a team of three.",
      "The team was later ruled ineligible under the competition's minimum age rule; IIT presented its Excellence Award in recognition of the original performance.",
    ],
    cvLine:
      "IEEEXtreme 18.0: 1st in Sri Lanka and 62nd globally among 8,000+ teams (Team CipherX); IIT Excellence Award 2025.",
  },
  {
    id: "cursor",
    title: "1st Place, Beyond Presence Track: Cursor Colombo 24-Hour Buildathon",
    meta: "Cursor | Team: Opti5 Labs",
    date: "May 2026",
    bullets: [
      "Ranked 1st in the track among 500+ selected participants after pitching OptiConvo to 30+ judges, including executives from Microsoft, AWS, Oracle, BlackRock and NVIDIA; won gold medals and USD 5,000+ in credits and prizes.",
    ],
    cvLine:
      "1st, Beyond Presence Track, Cursor Colombo 24-Hour Buildathon, 500+ selected participants (May 2026).",
  },
  {
    id: "deepmind",
    numeral: "22 / 1,600+",
    title: "OptiLearn, featured by Google DeepMind",
    meta: "Google DeepMind | Awesome Gemma",
    date: "2026",
    bullets: [
      "Selected as one of 22 projects from 1,600+ submissions and featured in Google DeepMind's Awesome Gemma repository, after approval by Google AI researcher Maarten Grootendorst.",
    ],
    cvLine:
      "OptiLearn featured by Google DeepMind in the Awesome Gemma repository, one of 22 projects from 1,600+ submissions (2026).",
  },
  {
    id: "scholarship",
    title: "IIT Achiever's Award Scholarship",
    meta: "Informatics Institute of Technology | University of Westminster",
    date: "Sep 2025",
    bullets: ["Awarded for outstanding academic performance in the Foundation Certificate in Computing."],
    letter: { href: letters.scholarship.href, label: letters.scholarship.label },
    cvLine: "IIT Achiever's Award Scholarship, for the Foundation Certificate in Computing (Sep 2025).",
  },
  {
    id: "deans-list",
    title: "Dean's List: School of Computing",
    meta: "Informatics Institute of Technology | University of Westminster",
    date: "2025/26",
    bullets: ["Selected for academic performance in Level 4 of the BEng (Hons) Software Engineering programme."],
    letter: { href: letters.deansList.href, label: letters.deansList.label },
    cvLine: "Dean's List, School of Computing, Level 4 (2025/26).",
  },
  {
    id: "iit-gold",
    title: "IIT Excellence Award 2026: National Gold in Competitions",
    meta: "Informatics Institute of Technology",
    date: "2026",
    bullets: ["Awarded National Gold in the Competitions category for OptiConvo, the winning Cursor Colombo Buildathon entry."],
    cvLine: "IIT Excellence Award 2026, National Gold in Competitions, for OptiConvo.",
  },
  {
    id: "edexcel",
    numeral: "7 A*",
    title: "Academic Distinction Awards | High Achiever Academic Scholarship",
    meta: "Pearson Edexcel | Lyceum International Schools",
    date: "Jun 2024",
    bullets: [
      "Seven subject distinction awards for 7 A* in Pearson Edexcel International GCSE, and a scholarship for A-Level study.",
    ],
    cvLine:
      "Seven Pearson Edexcel subject distinction awards for 7 A* at International GCSE, and a High Achiever Academic Scholarship (Jun 2024).",
  },
  {
    id: "lyceum-gold",
    numeral: "10",
    title: "Gold Award for Academic Excellence",
    meta: "Lyceum International Schools",
    date: "Jun 2024",
    bullets: ["Awarded ten gold medals for consistent academic excellence."],
    cvLine: "Lyceum Gold Award for Academic Excellence: ten gold medals (Jun 2024).",
  },
];

/**
 * The prints beside each step of the home page scene, by step. They do not
 * follow the achievement on screen: the strongest photos come first and the
 * quieter ones last (Chanitha's call after step 6). No step shows more than
 * two photos of the same event (BRIEF-v2 section 7). A tall photo goes second,
 * in the right-hand or front slot, so it never hides another print's caption.
 * Ids from content/photos.ts.
 */
export const featPhotos: string[][] = [
  ["cursor-team", "ieeextreme-award", "seamo-stage-2020"],
  ["iit-excellence-2026-stage", "cursor-medal", "cursor-judges"],
  ["ieeextreme-ranking", "seamo-medal", "iit-excellence-2026"],
  ["ieeextreme-team", "iit-excellence-trophies"],
  ["cursor-pitch", "seamo-merit-certificate"],
  ["optilearn-translate", "optilearn-connect"],
  ["edexcel-ceremony", "ieeextreme-certificate"],
  ["seamo-certificates", "iit-excellence-2026-certificates"],
  ["cursor-hall", "portrait-suit"],
];
