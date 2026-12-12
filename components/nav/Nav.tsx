"use client";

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

export function Nav() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const { play } = useSound();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const header = useRef<HTMLElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const menuBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const bar = header.current;
    if (!bar) return;
    let lastY = window.scrollY;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      if (Math.abs(y - lastY) < 6 && y > 120) return;
      bar.classList.toggle("is-hidden", y > 120 && y > lastY);
      lastY = y;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onLand = (event: Event) => {
      cancelAnimationFrame(frame);
      frame = 0;
      lastY = window.scrollY;
      bar.classList.remove("is-hidden");
      setActive((event as CustomEvent<string | null>).detail);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("site:land", onLand);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("site:land", onLand);
    };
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
      btn?.focus({ preventScroll: true });
    };
  }, [open]);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- close the sheet on route change
  useEffect(() => setOpen(false), [pathname]);

  const href = (id: string) => (isHome ? `#${id}` : `/#${id}`);

  return (
    <>
      <header
        ref={header}
        className="site-nav"
        data-menu-open={open || undefined}
        data-testid="site-nav"
      >
        <div className="nav-bar">
          <TransitionLink href={isHome ? "#top" : "/"} className="nav-mark tap">
            <Wordmark />
            <span className="sr-only">, home</span>
          </TransitionLink>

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
              className="nav-cv tap"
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
            <ul className="sheet-index">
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
