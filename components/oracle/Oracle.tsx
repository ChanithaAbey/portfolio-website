"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSound } from "@/components/sound/SoundProvider";
import { CloseIcon } from "@/components/ui/icons";
import { oracle } from "@/content/oracle";
import { ChatMark } from "./ChatMark";

const loadPanel = () => import("./OraclePanel").then((m) => m.OraclePanel);
const OraclePanel = dynamic(loadPanel, { ssr: false });

const PANEL_ID = "oracle";

/**
 * The way in to the chat: a coin in the bottom right corner. Its name stands
 * beside it at the top of the page, and steps back once the visitor scrolls
 * (a hover or the keyboard brings it out again). The chat itself is only
 * downloaded when someone reaches for the coin.
 */
export function Oracle() {
  const { play } = useSound();
  const [open, setOpen] = useState(false);
  const [wanted, setWanted] = useState(false);
  const [named, setNamed] = useState(true);
  const coin = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => {
      if (window.scrollY < 80) return;
      setNamed(false);
      window.removeEventListener("scroll", onScroll);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    coin.current?.focus({ preventScroll: true });
  }, []);

  return (
    <>
      <button
        ref={coin}
        type="button"
        className="oracle-coin"
        data-named={named && !open ? "" : undefined}
        aria-expanded={open}
        aria-controls={wanted ? PANEL_ID : undefined}
        aria-haspopup="dialog"
        onPointerEnter={() => {
          void loadPanel();
          play("hover", 6);
        }}
        onFocus={() => void loadPanel()}
        onClick={() => {
          play("click");
          setWanted(true);
          setOpen((o) => !o);
        }}
      >
        <span className="oracle-coin-name">{oracle.title}</span>
        <span className="oracle-coin-face">{open ? <CloseIcon /> : <ChatMark />}</span>
      </button>
      {wanted ? <OraclePanel id={PANEL_ID} open={open} onClose={close} /> : null}
    </>
  );
}
