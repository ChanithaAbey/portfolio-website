/**
 * "Ask the Oracle": the words around the chat, and facts it knows that no page
 * states. Everything else it knows is read from the other files in content/
 * (lib/oracle/facts.ts), so an edit there reaches its answers on the next deploy.
 *
 * The house rules apply here too: British English, no emojis, no em or en
 * dashes. Whatever is in this file is public: the Oracle will repeat it to
 * anyone who asks.
 */
export const oracle = {
  title: "Ask the Oracle",
  /** The first message, before anything has been asked. */
  greeting: "Ask me anything about Chanitha: the projects, the olympiads, the open source work, or how to get in touch.",
  placeholder: "Ask about Chanitha",
  /** Offered until the first question is asked. */
  suggestions: [
    "Who is Chanitha?",
    "What is OptiLearn?",
    "What did he fix in QuantLib?",
    "What does Opti5 Labs do?",
  ],
};

/** One fact a line. Add hobbies, favourites, opinions: anything a visitor might ask. */
export const extraFacts: string[] = [
  "Chanitha loves Greek mythology, a childhood love that began with Rick Riordan's Percy Jackson books. This site is themed around it.",
  "Chanitha credits his late grandfather with inspiring his love of reading and problem solving, and the site is dedicated to him.",
  "Outside software he sings and plays guitar, and has performed at IIT Culture Fest. At school he won national awards for art, swam competitively and was a Scout.",
  "He considers himself a builder more than anything.",
  "He designed and built this website himself with Next.js, three.js and GSAP.",
];
