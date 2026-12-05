// Personal photo manifest (BRIEF 9.5). Photos are proof, never decoration.
// Only entries with `consent: true` render. Chanitha sets consent after checking with
// anyone clearly identifiable in the shot. Missing files are skipped silently.
// See public/images/SORTING.md for how each file was identified.

export type PhotoSection = "origin" | "feats" | "work" | "experience";

export type Photo = {
  id: string;
  /** Source file under /public. Duotone variants are generated from it. */
  file: string;
  width: number;
  height: number;
  section: PhotoSection;
  /** Mono FIG caption body (after "FIG. nn / "). Facts from the brief or visible in the image only. */
  caption: string;
  alt: string;
  consent: boolean;
};

export const photos: Photo[] = [
  {
    id: "portrait",
    file: "/images/portrait.jpg",
    width: 1320,
    height: 1301,
    section: "origin",
    caption: "Chanitha Abeygunawardena",
    alt: "Chanitha, smiling, head and shoulders, in a dark shirt against a white wall.",
    consent: false,
  },
  {
    id: "seamo-stage-2020",
    file: "/images/seamo-stage-2020.jpg",
    width: 1280,
    height: 917,
    section: "feats",
    caption: "SEAMO 2020, bronze award winners",
    alt: "Students on a stage under a screen reading SEAMO X Bronze Award Winners, one holding the Sri Lankan flag.",
    consent: false,
  },
  {
    id: "seamo-medal",
    file: "/images/seamo-medal.jpg",
    width: 600,
    height: 800,
    section: "feats",
    caption: "SEAMO 2020, bronze medal",
    alt: "Close-up of a bronze Southeast Asian Mathematical Olympiad medal with a lightning-bolt rim.",
    consent: false,
  },
  {
    id: "ieeextreme-award",
    file: "/images/ieeextreme-award.jpg",
    width: 480,
    height: 853,
    section: "feats",
    caption: "IIT Excellence Award 2025, IEEEXtreme 18.0, Sri Lanka Rank 1",
    alt: "A glass IIT Excellence Awards trophy on a table beside a certificate reading IEEEXtreme 18.0, Sri Lanka Rank 1.",
    consent: false,
  },
  {
    id: "cursor-team",
    file: "/images/cursor-team.jpg",
    width: 1280,
    height: 852,
    section: "feats",
    caption: "Cursor Colombo 24H Buildathon, Beyond Presence Track",
    alt: "The Opti5 Labs team on stage at the Cursor Colombo 24H Buildathon holding a Best use of Beyond Presence prize cheque.",
    consent: false,
  },
  {
    id: "iit-excellence-2026",
    file: "/images/iit-excellence-2026.jpg",
    width: 1600,
    height: 1200,
    section: "feats",
    caption: "IIT Excellence Award 2026, National Gold",
    alt: "Chanitha in a suit holding an IIT Excellence Awards certificate and a glass trophy in a hotel corridor.",
    consent: false,
  },
  {
    id: "edexcel-ceremony",
    file: "/images/edexcel-ceremony.jpg",
    width: 1280,
    height: 929,
    section: "feats",
    // TODO(chanitha): confirm the event; it was identified from the original file name.
    caption: "Academic distinction award ceremony",
    alt: "Chanitha on stage receiving a certificate from a presenter in a red academic gown.",
    consent: false,
  },
  {
    id: "trophies",
    // TODO(chanitha): supply public/images/trophies.jpg (trophies and certificates shelf).
    file: "/images/trophies.jpg",
    width: 1280,
    height: 960,
    section: "feats",
    caption: "Trophies and certificates",
    alt: "A shelf of trophies, medals and framed certificates.",
    consent: false,
  },
  {
    id: "cursor-pitch",
    file: "/images/cursor-pitch.jpg",
    width: 1280,
    height: 852,
    section: "work",
    caption: "Demo on the Cursor Colombo 24H Buildathon stage",
    alt: "Two presenters on the Cursor Colombo Buildathon stage with a photorealistic avatar on the large screen behind them.",
    consent: false,
  },
  {
    id: "iit-excellence-2026-team",
    file: "/images/iit-excellence-2026-team.jpg",
    width: 1600,
    height: 1066,
    section: "work",
    caption: "IIT Excellence Awards 2026",
    alt: "Three students in suits holding Excellence Awards certificates and a trophy.",
    consent: false,
  },
  {
    id: "yarnos-mas",
    file: "/images/yarnos-mas.jpg",
    width: 1280,
    height: 960,
    section: "work",
    caption: "Discovery visit, MAS Holdings (Unichela)",
    alt: "Five team members standing in front of a Unichela, MAS Intimates sign.",
    consent: false,
  },
  {
    id: "yarnos-velona",
    file: "/images/yarnos-velona.jpg",
    width: 1280,
    height: 960,
    section: "work",
    // TODO(chanitha): confirm; identified from the original file name.
    caption: "Meeting with Velona Group and Threadworks leadership",
    alt: "Seven people standing behind a meeting-room table set with coffee cups and notebooks.",
    consent: false,
  },
  {
    id: "hacksphere-team",
    file: "/images/hacksphere-team.jpg",
    width: 1280,
    height: 959,
    section: "experience",
    caption: "HackSphere'26",
    alt: "Four organisers in front of a backdrop with Sysco LABS, IIT and IEEEXtreme logos.",
    consent: false,
  },
  {
    id: "micromaze-bots",
    file: "/images/micromaze-bots.jpg",
    width: 1280,
    height: 1157,
    section: "experience",
    caption: "MicroMaze 3.0, competition robots",
    alt: "Small maze-solving robots lined up on a table in front of a maze.",
    consent: false,
  },
  {
    id: "ieee-speech",
    file: "/images/ieee-speech.jpg",
    width: 532,
    height: 800,
    section: "experience",
    caption: "Speaking at Vertex",
    alt: "Chanitha speaking at a lectern microphone in front of an Informatics Institute of Technology backdrop.",
    consent: false,
  },
];
