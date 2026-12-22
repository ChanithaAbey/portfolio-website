/**
 * Turns the model's reply (server-sent events) into plain text for the chat
 * window, holding the house style on the way: no em or en dashes, no emojis,
 * and none of the model's private reasoning.
 */
export type Usage = { prompt_tokens?: number; completion_tokens?: number };

type Chunk = {
  /** The older Workers AI shape. */
  response?: string | null;
  /** The OpenAI shape. Reasoning arrives in fields of its own, which are not read. */
  choices?: { delta?: { content?: string | null } }[];
  usage?: Usage | null;
};

/** The words in one server-sent line, or null if there are none in it. */
function readLine(line: string): Chunk | null {
  if (!line.startsWith("data:")) return null;
  const data = line.slice(5).trim();
  if (!data || data === "[DONE]") return null;
  try {
    return JSON.parse(data) as Chunk;
  } catch {
    return null;
  }
}

export function houseStyle(s: string) {
  return s
    .replace(/(\d)\s*[\u2013\u2014]\s*(?=\d)/g, "$1 to ")
    .replace(/\s*[\u2013\u2014]\s*/g, ", ")
    .replace(/ ?\p{Extended_Pictographic}[\u{1F3FB}-\u{1F3FF}\uFE0F\u200D]*/gu, "");
}

/** Gemma can write its reasoning inline, between these marks. */
const THOUGHT_OPEN = "<|channel>";
const THOUGHT_CLOSE = "<channel|>";

/** Cleans text that arrives in pieces: keeps back whatever the next piece could still change. */
export function createCleaner() {
  let held = "";
  let thinking = false;

  return (piece: string, last = false) => {
    held += piece;
    let out = "";
    for (;;) {
      const mark = thinking ? THOUGHT_CLOSE : THOUGHT_OPEN;
      const at = held.indexOf(mark);
      if (at < 0) break;
      if (!thinking) out += held.slice(0, at);
      held = held.slice(at + mark.length);
      thinking = !thinking;
    }
    if (thinking) {
      // Only the end mark matters now, and it may be cut in two.
      held = last ? "" : held.slice(-THOUGHT_CLOSE.length);
      return houseStyle(out);
    }
    if (last) {
      out += held;
      held = "";
    } else {
      // The last words stay back, with any that a dash or an emoji joins to them:
      // what those become depends on both sides ("2024 to 2025", or a comma).
      const keep = held.match(/(?:\S*\s*[\u2013\u2014\p{Extended_Pictographic}]\s*)*\S*\s*\S*$/u)?.[0].length ?? 0;
      out += held.slice(0, held.length - keep);
      held = held.slice(held.length - keep);
    }
    return houseStyle(out);
  };
}

/**
 * The reply as a stream of plain text. `onEnd` runs once, however it ends (the
 * whole answer, an error, or the visitor leaving), with the usage if the model
 * reported it. `empty` is what is said if the model says nothing at all.
 */
export function plainText(
  events: ReadableStream<Uint8Array>,
  { onEnd, empty }: { onEnd: (usage: Usage | null) => void; empty: string },
): ReadableStream<Uint8Array> {
  const reader = events.getReader();
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  const clean = createCleaner();
  let buffer = "";
  let usage: Usage | null = null;
  let said = false;
  let ended = false;
  const end = () => {
    if (ended) return;
    ended = true;
    onEnd(usage);
  };

  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      const send = (text: string) => {
        const out = said ? text : text.trimStart();
        if (!out) return false;
        said = true;
        controller.enqueue(encoder.encode(out));
        return true;
      };
      const take = (lines: string[]) => {
        let sent = false;
        for (const line of lines) {
          const chunk = readLine(line);
          if (!chunk) continue;
          if (chunk.usage) usage = chunk.usage;
          const text = chunk.choices?.[0]?.delta?.content ?? chunk.response;
          if (text && send(clean(text))) sent = true;
        }
        return sent;
      };
      try {
        // Read on until there is something to show, or the reply is over.
        for (;;) {
          const { done, value } = await reader.read();
          buffer += done ? decoder.decode() : decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = done ? "" : (lines.pop() ?? "");
          const sent = take(lines);
          if (done) {
            send(clean("", true));
            if (!said) send(empty);
            end();
            controller.close();
            return;
          }
          if (sent) return;
        }
      } catch (error) {
        end();
        controller.error(error);
      }
    },
    async cancel(reason) {
      end();
      await reader.cancel(reason);
    },
  });
}
