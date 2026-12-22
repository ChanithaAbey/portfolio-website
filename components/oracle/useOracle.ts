"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MAX_HISTORY, type OracleMessage, type OracleProblem } from "@/lib/oracle/limits";

export type Turn = {
  id: number;
  question: string;
  answer: string;
  state: "waiting" | "speaking" | "done" | OracleProblem;
};

/**
 * The conversation, kept while the tab is open so it survives a trip to /cv
 * (where the chat is not shown). It is never written to the browser's storage.
 */
let kept: Turn[] = [];
let nextId = 1;

const PROBLEMS: readonly string[] = ["limited", "resting", "unavailable"] satisfies OracleProblem[];

/** Asks /api/ask, and puts the answer on screen as it arrives. */
export function useOracle() {
  const [turns, setTurns] = useState<Turn[]>(kept);
  const request = useRef<AbortController | null>(null);

  const update = useCallback((change: (turns: Turn[]) => Turn[]) => {
    kept = change(kept);
    setTurns(kept);
  }, []);

  const stop = useCallback(() => {
    request.current?.abort();
    request.current = null;
  }, []);

  // Leaving for /cv mid-answer: what has been said so far stays.
  useEffect(
    () => () => {
      stop();
      kept = kept.filter((t) => t.state !== "waiting").map((t) => (t.state === "speaking" ? { ...t, state: "done" } : t));
    },
    [stop],
  );

  const ask = useCallback(
    async (question: string) => {
      if (request.current) return;
      const controller = new AbortController();
      request.current = controller;
      const id = nextId++;
      const set = (patch: Partial<Turn>) => update((all) => all.map((t) => (t.id === id ? { ...t, ...patch } : t)));

      const history = kept
        .filter((t) => t.state === "done")
        .flatMap<OracleMessage>((t) => [
          { role: "user", content: t.question },
          { role: "assistant", content: t.answer },
        ])
        .slice(-MAX_HISTORY);
      update((all) => [...all, { id, question, answer: "", state: "waiting" }]);

      try {
        const res = await fetch("/api/ask", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: [...history, { role: "user", content: question }] }),
          signal: controller.signal,
        });
        if (!res.ok || !res.body) {
          const { error } = (await res.json().catch(() => ({}))) as { error?: string };
          set({ state: error && PROBLEMS.includes(error) ? (error as OracleProblem) : "unavailable" });
          return;
        }
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let answer = "";
        for (;;) {
          const { done, value } = await reader.read();
          answer += done ? decoder.decode() : decoder.decode(value, { stream: true });
          if (done) break;
          set({ answer, state: "speaking" });
        }
        set(answer.trim() ? { answer, state: "done" } : { state: "unavailable" });
      } catch {
        if (!controller.signal.aborted) set({ state: "unavailable" });
      } finally {
        if (request.current === controller) request.current = null;
      }
    },
    [update],
  );

  const clear = useCallback(() => {
    stop();
    update(() => []);
  }, [stop, update]);

  const last = turns.at(-1);
  return { turns, ask, clear, busy: last?.state === "waiting" || last?.state === "speaking" };
}
