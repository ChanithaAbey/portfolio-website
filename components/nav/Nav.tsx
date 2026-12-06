"use client";

import Link from "next/link";
import { BookCallButton } from "@/components/ui/BookCallButton";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { navLinks, profile } from "@/content/profile";
import { Wordmark } from "@/components/ui/Wordmark";
import { Sparkle } from "@/components/ui/Sparkle";
import { CloseIcon, DownloadIcon, MenuIcon } from "@/components/ui/icons";
import { useSound } from "@/components/sound/SoundProvider";
import { TransitionLink } from "@/components/transitions/TransitionLink";
import { Switches } from "./Switches";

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
  const NavA = isHome ? "a" : TransitionLink;

  return (
    <>
      <header
        className={`site-nav ${scrolled ? "is-scrolled" : ""} ${hidden && !open ? "is-hidden" : ""}`}
        data-testid="site-nav"
      >
        <div className="wrap flex items-center justify-between gap-4 h-16">
          <Link href="/" className="nav-mark tap">
            <Wordmark />
            <span className="sr-only">, home</span>
          </Link>

          <nav aria-label="Primary" className="hidden lg:flex items-center gap-1">
            <ul className="flex items-center gap-1">
              {navLinks.map((l, i) => (
                <li key={l.id}>
                  <NavA
                    href={href(l.id)}
                    className="nav-link tap"
                    aria-current={active === l.id ? "location" : undefined}
                    onMouseEnter={() => play("hover", i)}
                    onFocus={() => play("hover", i)}
                  >
                    {active === l.id ? <Sparkle className="nav-spark" /> : null}
                    {l.label}
                  </NavA>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-3">
            <Switches className="hidden xl:flex" />
            <a
              href={profile.cv}
              download
              className="btn btn-ghost !min-h-[44px] !px-4 hidden sm:inline-flex"
              onMouseEnter={() => play("hover", 6)}
              onClick={() => play("click")}
              data-testid="nav-cv"
            >
              CV
              <DownloadIcon />
            </a>
            <BookCallButton className="!min-h-[44px] !px-4" testId="nav-book" />
            <button
              ref={menuBtn}
              type="button"
              className="menu-btn xl:hidden tap justify-center"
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
                  <NavA href={href(l.id)} className="sheet-link" onClick={() => setOpen(false)}>
                    {l.label}
                  </NavA>
                </li>
              ))}
              <li>
                <TransitionLink href="/cv" className="sheet-link">
                  CV
                </TransitionLink>
              </li>
            </ul>
          </nav>
          <div className="wrap mt-12">
            <Switches className="flex-wrap sheet-switches" />
          </div>
        </div>
      ) : null}
    </>
  );
}
