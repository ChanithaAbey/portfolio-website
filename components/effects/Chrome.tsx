"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { SoundPrompt } from "@/components/sound/SoundPrompt";

const Cursor = dynamic(() => import("@/components/cursor/Cursor").then((m) => m.Cursor));

const GREETING = `
      .
     /|\\
  --- * ---
     \\|/
      '
Hello, engineer. The source is at github.com/ChanithaAbey. Say hi: chanitha.abey22@gmail.com`;

let greeted = false;

/** Route-aware global chrome. /cv gets no grain, no cursor and no sound prompt. */
export function Chrome() {
  const pathname = usePathname();
  const isCv = pathname === "/cv";

  useEffect(() => {
    if (greeted) return;
    greeted = true;
    console.log(GREETING);
  }, []);

  if (isCv) return null;
  return (
    <>
      <div className="grain" aria-hidden="true" />
      <SoundPrompt />
      <Cursor />
    </>
  );
}
