"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type KeyboardEvent } from "react";
import { Art } from "@/components/effects/Art";
import { useSound } from "@/components/sound/SoundProvider";
import { TransitionLink } from "@/components/transitions/TransitionLink";
import { ArrowRight, CloseIcon } from "@/components/ui/icons";
import { Sparkle } from "@/components/ui/Sparkle";
import { oracle } from "@/content/oracle";
import { contact, profile } from "@/content/profile";
import { MAX_QUESTION } from "@/lib/oracle/limits";
import { Answer } from "./Answer";
import { Tripod } from "./Tripod";
import { useOracle, type Turn } from "./useOracle";

/** Below this the chat is a sheet over the whole screen, and holds the focus (app/oracle.css repeats it). */
const SHEET_QUERY = "(max-width: 640px)";
const watchSheet = (changed: () => void) => {
  const query = window.matchMedia(SHEET_QUERY);
  query.addEventListener("change", changed);
  return () => query.removeEventListener("change", changed);
};
const isSheet = () => window.matchMedia(SHEET_QUERY).matches;

const email = `[${contact.personal.email}](mailto:${contact.personal.email})`;
const PROBLEM_TEXT = {
  limited: "That is a lot of questions in one minute. Give it a moment, then ask again.",
  resting: `The Oracle has answered all it can for today and will be back tomorrow. Until then, the [CV](/cv) covers most things, or you can email ${email} or [book a call](${profile.links.cal}).`,
  unavailable: `The Oracle could not answer just now. Please try again in a moment, or email ${email}.`,
};

function Reply({ turn, onNavigate }: { turn: Turn; onNavigate: () => void }) {
  if (turn.state === "waiting") {
    return (
      <div className="oracle-reply">
        <Tripod className="oracle-thinking" rising />
      </div>
    );
  }
  const problem = turn.state === "speaking" || turn.state === "done" ? null : PROBLEM_TEXT[turn.state];
  return (
    <div className="oracle-reply">
      <Sparkle className="oracle-spark" />
      <div className="oracle-words">
        {turn.answer ? <Answer text={turn.answer} onNavigate={onNavigate} /> : null}
        {problem ? <Answer text={problem} onNavigate={onNavigate} /> : null}
      </div>
    </div>
  );
}

/**
 * The chat window: a printed card in the corner on larger screens, with the
 * page still live behind it, and a full sheet on a phone. Apollo, who spoke
 * through Delphi, stands over its title.
 */
export function OraclePanel({ id, open, onClose }: { id: string; open: boolean; onClose: () => void }) {
  const { turns, ask, clear, busy } = useOracle();
  const { play } = useSound();
  const [draft, setDraft] = useState("");
  const panel = useRef<HTMLDivElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const sheet = useSyncExternalStore(watchSheet, isSheet, () => false);
  const last = turns.at(-1);

  // Into the field on opening; on a phone to the title, so the keyboard waits until it is wanted.
  useEffect(() => {
    if (open) (isSheet() ? title.current : field.current)?.focus({ preventScroll: true });
  }, [open]);

  // The sheet: the page behind holds still, and the sheet keeps to what the on-screen keyboard leaves.
  useEffect(() => {
    const el = panel.current;
    const view = window.visualViewport;
    if (!open || !sheet || !el) return;
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const fit = () => {
      if (!view) return;
      el.style.setProperty("--sheet-top", `${view.offsetTop}px`);
      el.style.setProperty("--sheet-height", `${view.height}px`);
    };
    fit();
    view?.addEventListener("resize", fit);
    view?.addEventListener("scroll", fit);
    return () => {
      document.body.style.overflow = before;
      view?.removeEventListener("resize", fit);
      view?.removeEventListener("scroll", fit);
    };
  }, [open, sheet]);

  // A new question goes to the top of the window, and its answer fills in below it.
  useEffect(() => {
    const el = log.current;
    const question = el?.querySelector<HTMLElement>(".oracle-turn:last-of-type");
    if (el && question) el.scrollTop = question.offsetTop - 16;
  }, [last?.id, open]);

  const send = (question: string) => {
    const q = question.trim();
    if (!q || busy) return;
    play("click");
    setDraft("");
    void ask(q);
  };
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    send(draft);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      onClose();
    }
    if (e.key !== "Tab" || !sheet || !panel.current) return;
    const stops = [...panel.current.querySelectorAll<HTMLElement>("a[href], button:not(:disabled), textarea")];
    const [first, end] = [stops[0], stops[stops.length - 1]];
    const at = document.activeElement;
    if (e.shiftKey ? at === first || at === title.current : at === end) {
      e.preventDefault();
      (e.shiftKey ? end : first).focus();
    }
  };

  const onNavigate = () => {
    if (isSheet()) onClose();
  };

  return (
    <div
      ref={panel}
      id={id}
      className="oracle-panel"
      role="dialog"
      aria-modal={sheet || undefined}
      aria-labelledby={`${id}-title`}
      data-open={open ? "" : undefined}
      inert={!open}
      onKeyDown={onKeyDown}
    >
      <header className="oracle-head" data-ground="blue">
        <Art id="apollo" className="oracle-apollo" decorative eager />
        <h2 id={`${id}-title`} ref={title} tabIndex={-1} className="oracle-title">
          {oracle.title}
        </h2>
        <button type="button" className="oracle-close" onClick={onClose}>
          <span className="sr-only">Close the chat</span>
          <CloseIcon />
        </button>
      </header>

      {/* The page's smooth scroll (Lenis) leaves the wheel alone in here. */}
      <div ref={log} className="oracle-log" data-lenis-prevent="" tabIndex={0} role="group" aria-label="Conversation">
        <div className="oracle-reply">
          <Sparkle className="oracle-spark" />
          <div className="oracle-words">
            <p>{oracle.greeting}</p>
          </div>
        </div>
        {turns.length ? null : (
          <ul className="oracle-suggestions" aria-label="Questions to start with">
            {oracle.suggestions.map((s) => (
              <li key={s}>
                <button type="button" onClick={() => send(s)}>
                  {s}
                  <ArrowRight />
                </button>
              </li>
            ))}
          </ul>
        )}
        {turns.map((t) => (
          <section key={t.id} className="oracle-turn">
            <p className="oracle-question">
              <span className="sr-only">You asked: </span>
              {t.question}
            </p>
            <Reply turn={t} onNavigate={onNavigate} />
          </section>
        ))}
      </div>
      {/* Read out once, whole, rather than word by word as it arrives. */}
      <p className="sr-only" role="status">
        {last?.state === "waiting" ? "The Oracle is thinking" : last?.state === "done" ? last.answer.replace(/\*\*|\]\([^)]*\)|\[/g, "") : last && last.state !== "speaking" ? "The Oracle could not answer" : ""}
      </p>

      <form className="oracle-form" onSubmit={onSubmit}>
        <label htmlFor={`${id}-field`} className="sr-only">
          Your question
        </label>
        <textarea
          id={`${id}-field`}
          ref={field}
          rows={1}
          maxLength={MAX_QUESTION}
          placeholder={oracle.placeholder}
          value={draft}
          enterKeyHint="send"
          autoComplete="off"
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
            e.preventDefault();
            send(draft);
          }}
        />
        <button type="submit" className="oracle-send" disabled={busy || !draft.trim()}>
          <span className="sr-only">Ask</span>
          <ArrowRight />
        </button>
      </form>
      <p className="oracle-note">
        <span>
          Written by AI, so it can be wrong. Questions are sent to Cloudflare.{" "}
          <TransitionLink href="/privacy" className="link" prefetch={false} onClick={onNavigate}>
            Privacy notice
          </TransitionLink>
        </span>
        {turns.length ? (
          <button type="button" className="oracle-clear" onClick={() => { clear(); field.current?.focus(); }}>
            Clear
          </button>
        ) : null}
      </p>
    </div>
  );
}
