import { getCloudflareContext } from "@opennextjs/cloudflare";
import { contact } from "@/content/profile";
import { hasAllowance, recordUse } from "@/lib/oracle/allowance";
import { MAX_HISTORY, MAX_QUESTION, type OracleMessage, type OracleProblem } from "@/lib/oracle/limits";
import { buildMessages } from "@/lib/oracle/prompt";
import { plainText, type Usage } from "@/lib/oracle/stream";

/**
 * "Ask the Oracle" (components/oracle). Takes the conversation so far, answers
 * the last question with a model on Workers AI, and streams the words back.
 * Nothing here is stored: only a daily total of the AI used (allowance.ts).
 * What happens to a question is set out in the privacy notice
 * (app/privacy/page.tsx): keep the two in step.
 */
export const dynamic = "force-dynamic";

/**
 * Tried in order: the next one is asked only if the one before does not start.
 * Both are in the free allowance. Prices are neurons per million tokens, from
 * https://developers.cloudflare.com/workers-ai/platform/pricing/ (Dec 2026).
 */
const MODELS = [
  { id: "@cf/google/gemma-4-26b-a4b-it", input: 9091, output: 27273 },
  { id: "@cf/zai-org/glm-4.7-flash", input: 5500, output: 36400 },
] as const;

const MAX_ANSWER_TOKENS = 450;
/** An earlier answer is context, not the question: a long one is cut. */
const MAX_EARLIER_ANSWER = 1200;

const problem = (error: OracleProblem | "invalid", status: number) => Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });

/** The conversation, trimmed to its last few messages, or null if it is not one. */
function readConversation(body: unknown): OracleMessage[] | null {
  const raw = (body as { messages?: unknown } | null)?.messages;
  if (!Array.isArray(raw) || !raw.length) return null;
  const messages: OracleMessage[] = [];
  for (const m of raw.slice(-(MAX_HISTORY + 1))) {
    if (typeof m?.content !== "string" || (m.role !== "user" && m.role !== "assistant")) return null;
    const content = m.content.trim();
    if (!content || (m.role === "user" && content.length > MAX_QUESTION)) return null;
    messages.push({ role: m.role, content: m.role === "user" ? content : content.slice(0, MAX_EARLIER_ANSWER) });
  }
  while (messages[0]?.role === "assistant") messages.shift();
  return messages.at(-1)?.role === "user" ? messages : null;
}

/** Tokens, on the high side, for when the model does not say: Sinhala and Tamil take more than English. */
const roughTokens = (text: string) => Math.ceil(new TextEncoder().encode(text).length / 3.5);

export async function POST(request: Request) {
  // Only this site's own pages: another site's page cannot spend the allowance.
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return problem("invalid", 403);

  const conversation = readConversation(await request.json().catch(() => null));
  if (!conversation) return problem("invalid", 400);

  let env: CloudflareEnv;
  let ctx: { waitUntil(p: Promise<unknown>): void };
  try {
    ({ env, ctx } = getCloudflareContext());
  } catch {
    return problem("unavailable", 503); // Not on Cloudflare: `pnpm dev` or `pnpm start`.
  }
  if (!env.AI || !env.ORACLE_USAGE || !env.ORACLE_VISITOR_LIMIT || !env.ORACLE_EVERYONE_LIMIT) return problem("unavailable", 503);

  try {
    const visitor = request.headers.get("cf-connecting-ip") ?? "unknown";
    if (!(await env.ORACLE_VISITOR_LIMIT.limit({ key: visitor })).success) return problem("limited", 429);
    if (!(await env.ORACLE_EVERYONE_LIMIT.limit({ key: "everyone" })).success) return problem("limited", 429);
    if (!(await hasAllowance(env))) return problem("resting", 503);
  } catch (error) {
    // Without the count there is no telling what is free, so there is no answer either.
    console.error("oracle: could not check the limits", error);
    return problem("unavailable", 503);
  }

  const messages = buildMessages(conversation);
  const inputTokens = roughTokens(messages.map((m) => m.content).join("\n"));

  for (const model of MODELS) {
    try {
      const events = await env.AI.run(model.id, {
        messages,
        stream: true,
        stream_options: { include_usage: true },
        max_completion_tokens: MAX_ANSWER_TOKENS,
        temperature: 0.3,
        chat_template_kwargs: { enable_thinking: false },
      });
      const record = (usage: Usage | null) => {
        const input = usage?.prompt_tokens ?? inputTokens;
        const output = usage?.completion_tokens ?? MAX_ANSWER_TOKENS;
        ctx.waitUntil(
          recordUse(env, (input * model.input + output * model.output) / 1e6).catch((error) =>
            console.error("oracle: could not record the use", error),
          ),
        );
      };
      return new Response(
        plainText(events, {
          onEnd: record,
          empty: `I could not find the words for that one. Try asking another way, or email Chanitha at [${contact.personal.email}](mailto:${contact.personal.email}).`,
        }),
        { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } },
      );
    } catch (error) {
      console.error(`oracle: ${model.id} did not answer`, error);
      // 3036: the account's free allowance for today is gone. No other model will answer either.
      if (/\b3036\b|daily free allocation/i.test(String(error))) return problem("resting", 503);
    }
  }
  return problem("unavailable", 503);
}
