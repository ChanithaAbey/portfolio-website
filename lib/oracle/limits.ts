/** Shared by the chat window and the API route, so both agree on what is allowed. */
export const MAX_QUESTION = 400;
/** Earlier messages sent along with a question, so a follow-up makes sense. */
export const MAX_HISTORY = 6;

export type OracleRole = "user" | "assistant";
export type OracleMessage = { role: OracleRole; content: string };

/**
 * Why there is no answer:
 *   limited      this visitor (or everyone together) asked too much in a minute;
 *   resting      the free daily allowance is used up;
 *   unavailable  the AI did not answer, or is not set up here (a local `pnpm start`).
 */
export type OracleProblem = "limited" | "resting" | "unavailable";
