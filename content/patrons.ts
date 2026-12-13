/**
 * Each home section's patron, as a small line set vertically at the right
 * edge while the section is on screen (components/effects/SectionRail.tsx).
 * Keyed by the section's id; "top" is the hero (shown once the visitor starts
 * scrolling), "colophon" the footer. The lines name the figure, never "god"
 * or "goddess".
 */
export const patrons: Record<string, string> = {
  top: "The open sky above it all belongs to Zeus",
  about: "The story is kept by Athena in all her wisdom",
  achievements: "Every win crowned by the blessings of Nike",
  projects: "Every build mapped through the maze of Daedalus",
  education: "Every lesson tended at the hearth of Hestia",
  experience: "Every role lit by the rising sun of Apollo",
  skills: "Every skill forged at the anvil of Hephaestus",
  contact: "Messages handled directly by Hermes himself",
  colophon: "Signed off by Icarus, falling towards the sea",
};
