/**
 * "Ask the Oracle": the words around the chat. What it knows, and how it
 * answers, is content/brain.md: one hand-written file, sent with every question.
 *
 * The house rules apply here too: British English, no emojis, no em or en
 * dashes.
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
    "What is he into outside code?",
  ],
};
