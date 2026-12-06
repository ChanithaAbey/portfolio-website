import { letters } from "./profile";

export type EducationEntry = {
  id: string;
  title: string;
  org: string;
  dates: string;
  body: string;
  letters?: { href: string; label: string }[];
};

export const education: EducationEntry[] = [
  {
    id: "westminster",
    title: "BEng (Hons) Software Engineering",
    org: "University of Westminster via Informatics Institute of Technology, Colombo",
    dates: "Sep 2025 to May 2029 (expected)",
    body: "Dean's List (Level 4, 2025/26); IIT Achiever's Award Scholarship. Modules include Data Structures and Algorithms, Object Oriented Programming, Practical Machine Learning, Database Systems.",
    letters: [
      { href: letters.deansList.href, label: letters.deansList.name },
      { href: letters.scholarship.href, label: letters.scholarship.name },
    ],
  },
  {
    id: "foundation",
    title: "Foundation Certificate in Computing",
    org: "Informatics Institute of Technology",
    dates: "Sep 2024 to Sep 2025",
    body: "Distinction, the highest classification.",
  },
  {
    id: "igcse",
    title: "Pearson Edexcel International GCSE",
    org: "Lyceum International School, Wattala",
    dates: "2012 to 2024",
    body: "7 A* (six Grade 9s, one Grade 8).",
  },
];
