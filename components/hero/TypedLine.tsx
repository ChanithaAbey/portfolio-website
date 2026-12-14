"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const WORD_HOLD_MS = 2200;
const WORD_DELETE_MS = 84;
const WORD_TYPE_MS = 104;
/** The first title's hold, counted from the end of the pre-loader: covers the
 *  line's 1.7 s rise into view (hero.css), then leaves it up to be read. */
const FIRST_HOLD_MS = 4200;

type TypedWordState = {
  index: number;
  text: string;
  mode: "typing" | "holding" | "deleting";
};

/** True when the visitor asks for reduced motion; false during SSR. */
function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
}

/** The pre-loader clears `data-loading` and then fires `loader:done` (LoaderGate.tsx, lib/theme.ts). */
function subscribeLoaderDone(onChange: () => void) {
  window.addEventListener("loader:done", onChange);
  return () => window.removeEventListener("loader:done", onChange);
}
const loaderDoneNow = () => !document.documentElement.hasAttribute("data-loading");
const loaderDoneOnServer = () => false;

/** False until the pre-loader has finished; false during SSR and hydration. */
function useLoaderDone() {
  return useSyncExternalStore(subscribeLoaderDone, loaderDoneNow, loaderDoneOnServer);
}

export function useTypedWord(words: readonly string[]) {
  const shouldReduceMotion = useReducedMotion();
  const loaderDone = useLoaderDone();
  const firstHold = useRef(true);
  const [state, setState] = useState<TypedWordState>({
    index: 0,
    text: words[0] ?? "",
    mode: "holding",
  });

  useEffect(() => {
    if (shouldReduceMotion || !loaderDone || words.length <= 1) return;

    const currentWord = words[state.index % words.length];
    let delay = WORD_TYPE_MS;
    let nextState = state;

    if (state.mode === "holding") {
      delay = firstHold.current ? FIRST_HOLD_MS : WORD_HOLD_MS;
      nextState = { ...state, mode: "deleting" };
    } else if (state.mode === "deleting") {
      delay = WORD_DELETE_MS + Math.round(Math.random() * 12);
      if (state.text.length > 0) {
        nextState = { ...state, text: state.text.slice(0, -1) };
      } else {
        nextState = {
          index: (state.index + 1) % words.length,
          text: "",
          mode: "typing",
        };
      }
    } else {
      delay = WORD_TYPE_MS + Math.round(Math.random() * 18);
      if (state.text.length < currentWord.length) {
        nextState = {
          ...state,
          text: currentWord.slice(0, state.text.length + 1),
        };
      } else {
        nextState = { ...state, mode: "holding" };
      }
    }

    const timeout = window.setTimeout(() => {
      if (state.mode === "holding") firstHold.current = false;
      setState(nextState);
    }, delay);
    return () => window.clearTimeout(timeout);
  }, [shouldReduceMotion, loaderDone, state, words]);

  return {
    typedWord: shouldReduceMotion ? words[0] ?? "" : state.text,
    activeIndex: shouldReduceMotion ? 0 : state.index,
  };
}

/** The hero's titles, typed in and deleted one letter at a time. `words` must be a stable (module-scope) array. */
export function TypedLine({ words }: { words: readonly string[] }) {
  const { typedWord } = useTypedWord(words);

  return (
    <span className="typed-slot" aria-live="polite">
      <span className="typed-word">{typedWord || " "}</span>
      <span className="typed-caret" aria-hidden="true">|</span>
    </span>
  );
}
