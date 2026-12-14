export type EducationEntry = {
  id: string;
  title: string;
  org: string;
  dates: string;
  body: string;
};

export const schools = {
  westminster: { name: "University of Westminster", url: "https://www.westminster.ac.uk/" },
  iit: { name: "Informatics Institute of Technology", url: "https://www.iit.ac.lk/" },
  lyceum: { name: "Lyceum International School, Wattala" },
};

export const education: EducationEntry[] = [
  {
    id: "westminster",
    title: "BEng (Hons) Software Engineering",
    org: `${schools.westminster.name} via ${schools.iit.name}, Colombo`,
    dates: "Sep 2025 to May 2029 (expected)",
    body: "Studying Data Structures and Algorithms, Object Oriented Programming, Practical Machine Learning, Database Systems, and Software Engineering Principles and Practice. Also performed as a vocalist and guitarist at IIT Culture Fest.",
  },
  {
    id: "foundation",
    title: "Foundation Certificate in Computing",
    org: schools.iit.name,
    dates: "Sep 2024 to Sep 2025",
    body: "Completed with Distinction, the programme’s highest classification. Led CryoSync, the only project from the foundation batch selected for CuttingEdge.",
  },
  {
    id: "igcse",
    title: "Pearson Edexcel International GCSEs",
    org: schools.lyceum.name,
    dates: "Sep 2014 to Jul 2024",
    body: "Achieved 7A*. Studied a science-focused curriculum and received national awards for art. Also took part in music, public speaking, Scouts and competitive swimming.",
  },
];
