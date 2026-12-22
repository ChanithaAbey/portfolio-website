/** The case studies as plain text (the "*.mdx" rule in next.config.ts), for the Oracle's facts. */
declare module "*.mdx" {
  const text: string;
  export default text;
}

/** The Oracle's brain, content/brain.md, as plain text (the "*.md" rule in next.config.ts). */
declare module "*.md" {
  const text: string;
  export default text;
}

/** The bindings in wrangler.jsonc that the Oracle uses, and only what it uses of them. */
interface CloudflareEnv {
  AI: {
    run(
      model: string,
      input: {
        messages: { role: "system" | "user" | "assistant"; content: string }[];
        stream: true;
        stream_options?: { include_usage?: boolean };
        max_completion_tokens?: number;
        temperature?: number;
        chat_template_kwargs?: { enable_thinking?: boolean };
      },
    ): Promise<ReadableStream<Uint8Array>>;
  };
  ORACLE_USAGE: {
    get(key: string): Promise<string | null>;
    put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
  };
  ORACLE_VISITOR_LIMIT: { limit(options: { key: string }): Promise<{ success: boolean }> };
  ORACLE_EVERYONE_LIMIT: { limit(options: { key: string }): Promise<{ success: boolean }> };
}
