"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { navLinks, profile } from "@/content/profile";
import { Wordmark } from "@/components/ui/Wordmark";
import { Sparkle } from "@/components/ui/Sparkle";
import { CloseIcon, DownloadIcon, MenuIcon } from "@/components/ui/icons";
import { useSound } from "@/components/sound/SoundProvider";
import { TransitionLink } from "@/components/transitions/TransitionLink";
import { Switches } from "./Switches";

/**
 * Two ways to read the site: the full story (the home page) or a quick look
 * (the one-page CV at /cv). Links, not a toggle: each goes to its page, and
 * the one you are on is marked.
 */
function ViewSwitch({ pathname, className = "" }: { pathname: string; className?: string }) {
  const onCv = pathname === "/cv";
  const isHome = pathname === "/";
  return (
    <div className={`view-switch t-label ${className}`} role="group" aria-label="How to read the site">
      {isHome ? (
        <TransitionLink href="#top" className="is-on" aria-current="page">
          Story
        </TransitionLink>
      ) : (
        <TransitionLink href="/" className={onCv ? "" : "is-on"}>
          Story
        </TransitionLink>
      )}
      <span aria-hidden="true" className="switch-sep">
        /
      </span>
      {onCv ? (
        <span className="is-on" aria-current="page">
          Quick look
        </span>
      ) : (
        <TransitionLink href="/cv">Quick look</TransitionLink>
      )}
    </div>
  );
}

/**
 * The nav: one full-width bar in three parts. The wordmark in the left corner;
 * every section centred on the page, the one on screen marked by the sparkle
 * under its name (out of the flow, so nothing shifts); and in the right corner a
 * hairline plate holding the reading switch (Story, or the quick look at
 * the CV page) and the day/night and sound keys, then Download CV. Below
 * 1280 px the plate moves into the menu; below 1024 px the sections do too.
 */
export function Nav() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const { play } = useSound();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const lastY = useRef(0);
  const sheetRef = useRef<HTMLDivElement>(null);
  const menuBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      setHidden(y > 120 && y > lastY.current);
      lastY.current = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Current-section marker (the sparkle) on the home page.
  useEffect(() => {
    if (!isHome) return;
    const ids = navLinks.map((l) => l.id);
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [isHome]);

  // Mobile sheet: Esc closes, focus moves in and back.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const btn = menuBtn.current;
    sheetRef.current?.querySelector<HTMLElement>("a,button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "Tab" && sheetRef.current) {
        const f = sheetRef.current.querySelectorAll<HTMLElement>("a,button");
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      btn?.focus();
    };
  }, [open]);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- close the sheet on route change
  useEffect(() => setOpen(false), [pathname]);

  const href = (id: string) => (isHome ? `#${id}` : `/#${id}`);

  return (
    <>
      <header
        className={`site-nav ${scrolled ? "is-scrolled" : ""} ${hidden && !open ? "is-hidden" : ""}`}
        data-testid="site-nav"
      >
        <div className="nav-bar">
          <Link href="/" className="nav-mark tap">
            <Wordmark />
            <span className="sr-only">, home</span>
          </Link>

          <nav aria-label="Primary" className="nav-sections">
            <ul>
              {navLinks.map((l, i) => (
                <li key={l.id}>
                  <TransitionLink
                    href={href(l.id)}
                    className="nav-link"
                    aria-current={active === l.id ? "location" : undefined}
                    onMouseEnter={() => play("hover", i)}
                    onFocus={() => play("hover", i)}
                  >
                    {l.label}
                    {active === l.id ? <Sparkle className="nav-spark" /> : null}
                  </TransitionLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="nav-tools">
            <div className="nav-plate">
              <ViewSwitch pathname={pathname} />
              <Switches compact />
            </div>
            <a
              href={profile.cv}
              download
              className="btn btn-primary nav-cv"
              onMouseEnter={() => play("hover", 6)}
              onClick={() => play("click")}
              data-testid="nav-cv"
            >
              <span className="nav-cv-long">Download CV</span>
              <span className="nav-cv-short" aria-hidden="true">
                CV
              </span>
              <DownloadIcon />
            </a>
            <button
              ref={menuBtn}
              type="button"
              className="menu-btn tap justify-center"
              aria-expanded={open}
              aria-controls="mobile-sheet"
              onClick={() => setOpen(true)}
            >
              <span className="sr-only">Open menu</span>
              <MenuIcon />
            </button>
          </div>
        </div>
      </header>

      {open ? (
        <div
          id="mobile-sheet"
          ref={sheetRef}
          className="mobile-sheet"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
        >
          <div className="wrap flex items-center justify-between h-16">
            <span className="t-label">Menu</span>
            <button type="button" className="tap justify-center" onClick={() => setOpen(false)}>
              <span className="sr-only">Close menu</span>
              <CloseIcon />
            </button>
          </div>
          <nav aria-label="Mobile" className="wrap mt-8">
            <ul className="flex flex-col gap-2">
              {navLinks.map((l) => (
                <li key={l.id}>
                  <TransitionLink href={href(l.id)} className="sheet-link" onClick={() => setOpen(false)}>
                    {l.label}
                  </TransitionLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="wrap mt-12 flex flex-wrap items-center gap-2 sheet-switches">
            <ViewSwitch pathname={pathname} className="switch" />
            <Switches className="flex-wrap" />
          </div>
        </div>
      ) : null}
    </>
  );
}
