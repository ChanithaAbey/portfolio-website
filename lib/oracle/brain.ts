/**
 * content/brain.md as the model reads it: without its HTML comments, which are
 * notes for whoever edits the file. Shared by lib/oracle/prompt.ts and the
 * tests, so the length the tests check is the length that is sent.
 */
export const brainText = (file: string) =>
  file
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

/** The most the brain may hold once its comments are stripped. */
export const MAX_BRAIN = 12_000;
