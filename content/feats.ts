/**
 * Achievements (Nike), in display order. Shared by the home page and /cv.
 * Ranges use "to", never a dash.
 */
export type Feat = {
  id: string;
  title: string;
  /** Organisation and team line, set in mono. */
  meta: string;
  date?: string;
  /** Supports inline bold and italics in the achievement card. */
  bullets: string[];
  /** One line for /cv Highlights. */
  cvLine: string;
  /** Award or recognition names for structured data. */
  awards?: string[];
};

export const feats: Feat[] = [
  {
    id: "seamo",
    title: "Southeast Asian Mathematical Olympiad",
    awards: [
      "Southeast Asian Mathematical Olympiad (SEAMO) bronze medal, 9th in Sri Lanka (2020)",
      "SEAMO X Merit Award, global finals, 4th in Sri Lanka and 121st of 50,000+ entrants (2021)",
    ],
    meta: "Bronze Medallist 2020 · Global Finalist and Merit Award 2021",
    bullets: [
      "Ranked **4th in Sri Lanka and 121st globally** out of 50,000+ entrants. Selected for Sri Lanka’s national cohort and earned a Merit Award at the SEAMO X Champions Division global finals.",
      "Won bronze at SEAMO 2020, placing 9th in Sri Lanka. The competition drew entrants from countries including Australia, Brazil, China, India, the UK and the US.",
      "Trained at the University of Colombo in a SLOMF-sponsored programme for the Southeast Asian Mathematical Olympiad and the Thailand International Mathematical Olympiad.",
    ],
    cvLine:
      "SEAMO X 2021, Sri Lanka national cohort: 4th in Sri Lanka and 121st of 50,000+ competitors from 22 countries, and a Merit Award at the global finals; bronze medal at SEAMO 2020 (9th in Sri Lanka).",
  },
  {
    id: "ieeextreme",
    title: "IIT Excellence Award 2025: IEEEXtreme 18.0",
    awards: ["IIT Excellence Award 2025"],
    meta: "Team CipherX | National Rank: 1 | Global Rank: 62",
    date: "Nov 2024",
    bullets: [
      "Ranked **1st in Sri Lanka and 62nd globally** as Team CipherX, completing every challenge in IEEE’s 24-hour competition with 8,000+ teams and 19,500+ participants.",
      "Received the **IIT Excellence Award 2025** in recognition of the team’s original performance.",
      "Two months after the competition, the team was ruled ineligible under the minimum age requirement of 18. Chanitha was aged 15 and both teammates were 17.",
    ],
    cvLine:
      "IEEEXtreme 18.0: 1st in Sri Lanka and 62nd globally among 8,000+ teams (Team CipherX), later ruled ineligible under the minimum age rule; IIT Excellence Award 2025 for the original performance.",
  },
  {
    id: "cursor",
    title: "1st Place in Track: Cursor Colombo Buildathon",
    awards: ["1st place, Beyond Presence track, Cursor Colombo Buildathon (2026)"],
    meta: "Beyond Presence Track Winner | Opti5 Labs",
    date: "May 2026",
    bullets: [
      "Placed **1st in the Beyond Presence track** at the Cursor Colombo 24-Hour Buildathon, which drew 500+ selected participants. The team won gold medals and USD 5,000+ in credits and prizes.",
      "Co-built OptiConvo in 24 hours, a multilingual AI simulator for practising interviews, pitches and other high-stakes conversations with lifelike avatars that speak and react in real time.",
      "Pitched and demoed OptiConvo live to 30+ judges, including representatives from Microsoft, NVIDIA, AWS, Oracle and BlackRock.",
    ],
    cvLine:
      "1st, Beyond Presence Track, Cursor Colombo 24-Hour Buildathon, 500+ selected participants (May 2026).",
  },
  {
    id: "deepmind",
    title: "Google DeepMind Feature",
    awards: ["OptiLearn featured by Google DeepMind in Awesome Gemma, one of 22 projects from 1,600+ submissions (2026)"],
    meta: "Google DeepMind | Awesome Gemma",
    date: "Sep 2026",
    bullets: [
      "**Featured by Google DeepMind** in its Awesome Gemma repository as one of **22 projects selected from 1,600+ submissions**, following review by Google AI researcher Maarten Grootendorst.",
      "Built OptiLearn for refugee classrooms and schools with unreliable internet, bringing AI tutoring and live translation to a single teacher laptop.",
      "Field-tested the platform in a Sri Lankan school and designed it to cost under USD 200 per student, against a UNHCR baseline of USD 1,051.",
    ],
    cvLine:
      "OptiLearn featured by Google DeepMind in the Awesome Gemma repository, one of 22 projects from 1,600+ submissions (2026).",
  },
  {
    id: "scholarship",
    title: "IIT Achiever's Scholarship",
    awards: ["IIT Achiever's Award and Scholarship (2025)"],
    meta: "Informatics Institute of Technology",
    date: "Sep 2025",
    bullets: [
      "Awarded the **IIT Achiever’s Award and Scholarship** in recognition of prior achievements.",
      "Joined the Informatics Institute of Technology (IIT) at age 15.",
      "Completed IIT’s Foundation Certificate in Computing before progressing to the BEng (Hons) in Software Engineering.",
    ],
    cvLine: "IIT Achiever's Award and Scholarship, in recognition of prior achievements (Sep 2025).",
  },
  {
    id: "deans-list",
    title: "Dean's List",
    awards: ["Dean's List, School of Computing, University of Westminster at IIT (2025/26)"],
    meta: "Informatics Institute of Technology | University of Westminster",
    date: "2025/26",
    bullets: [
      "Named to the School of Computing Dean’s List for 2025/26.",
      "Recognised for academic performance in Level 4 (**89%, first-class equivalent**).",
      "Completed the first year of the University of Westminster’s BEng (Hons) Software Engineering programme at IIT.",
    ],
    cvLine: "Dean's List, School of Computing, Level 4 (2025/26).",
  },
  {
    id: "iit-gold",
    title: "IIT Excellence Award 2026: National Gold",
    awards: ["IIT Excellence Award 2026, National Gold"],
    meta: "Informatics Institute of Technology",
    date: "2026",
    bullets: [
      "Received **National Gold** in the Student Competitions category at the 2026 IIT Excellence Awards.",
      "Recognised for Opti5 Labs’ Beyond Presence track win at the Cursor Colombo 24-Hour Buildathon.",
      "Earned a second consecutive IIT Excellence Award, following the 2025 award for IEEEXtreme 18.0.",
    ],
    cvLine: "IIT Excellence Award 2026, National Gold in Student Competitions, for OptiConvo.",
  },
  {
    id: "edexcel",
    title: "Academic Distinction and Scholarship",
    awards: ["Academic Distinction Awards and High Achiever Academic Scholarship, Lyceum International School (2024)"],
    meta: "Pearson Edexcel | Lyceum International Schools",
    date: "Jun 2024",
    bullets: [
      "Earned **7 A\\*** grades in Pearson Edexcel International GCSEs, with six Grade 9s and one Grade 8.",
      "Received Academic Distinction Awards and the High Achiever Academic Scholarship from Lyceum International School.",
      "Featured in *The Sunday Times* for Pearson Edexcel results.",
    ],
    cvLine:
      "7 A* in Pearson Edexcel International GCSEs (six Grade 9s, one Grade 8); Academic Distinction Awards and the High Achiever Academic Scholarship from Lyceum (Jun 2024).",
  },
  {
    id: "lyceum-gold",
    title: "Gold Award for Academic Excellence",
    awards: ["Ten gold awards for academic excellence, Lyceum International School (2024)"],
    meta: "Lyceum International Schools",
    date: "Jun 2024",
    bullets: [
      "Received **10 gold awards** for consistent academic excellence at Lyceum International School Wattala.",
      "Subjects included Physics, Maths, Computer Science, Chemistry, Biology, Human Biology, Literature and English.",
      "Earned the strongest marks in **Physics, Maths and Computer Science**.",
    ],
    cvLine: "Lyceum Gold Award for Academic Excellence: ten gold awards (Jun 2024).",
  },
];

/**
 * The prints beside each step of the home page scene, by step. They do not
 * follow the achievement on screen. The order is the one in IMAGE-MAP.md.
 * No step shows more than
 * two photos of the same event (BRIEF-v2 section 7). A tall photo sits in the
 * right-hand slot, so its caption stays clear of the print in front.
 * Ids from content/photos.ts.
 */
export const featPhotos: string[][] = [
  ["seamo-stage-2020", "ieeextreme-award", "cursor-team"],
  ["iit-excellence-2026-stage", "cursor-medal", "seamo-certificates"],
  ["edexcel-ceremony", "ieee-speech", "iit-excellence-2026"],
  ["cursor-pitch", "seamo-medal", "iit-excellence-trophies"],
  ["cursor-judges", "techtrek-workshop", "infotel-stand"],
  ["vertex-group", "micromaze-bots", "micromaze-group"],
  ["sunday-times", "iit-excellence-2026-certificates", "iit-excellence-2026-team"],
  ["ras-team", "hacksphere-team"],
  ["workshop", "cursor-hall"],
];
