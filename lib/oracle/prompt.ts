import "server-only";
import brainFile from "@/content/brain.md";
import { brainText } from "./brain";
import { caseStudiesFor } from "./facts";
import type { OracleMessage } from "./limits";

/**
 * The Oracle's system prompt: content/brain.md (how to answer, and everything
 * it knows about Chanitha), today's date, then the case study of any project
 * the conversation is about. The brain is written by hand: see the README.
 */
const brain = brainText(brainFile);

/** The messages for the model: the system prompt, then the conversation. */
export function buildMessages(conversation: OracleMessage[]) {
  const asked = conversation
    .filter((m) => m.role === "user")
    .map((m) => m.content)
    .reverse();
  const today = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "Asia/Colombo" }).format(new Date());
  const system = [brain, `Today is ${today}.`, ...caseStudiesFor(asked)].join("\n\n");
  return [{ role: "system" as const, content: system }, ...conversation];
}
