"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { contact } from "@/content/profile";

export type Inbox = "personal" | "projects";

const OPTIONS: { value: Inbox; label: string; address: string }[] = [
  { value: "personal", label: "Personal", address: contact.personal.email },
  { value: "projects", label: "Opti5 Labs", address: contact.projects.email },
];

/**
 * The contact form's inbox choice. A browser's own select list cannot be
 * styled, so once the page is running this is a select-only combobox (the
 * WAI-ARIA pattern): a field showing the choice, and a list under it with
 * each inbox's name and address. Arrow keys, Home and End move, Enter or Space
 * chooses, Escape closes, a letter jumps to the inbox starting with it.
 * Without JS (and before hydration) it is a plain select, so the form still
 * works. The value is posted as "to" either way.
 */
export function InboxSelect({ value, onChange }: { value: Inbox; onChange: (v: Inbox) => void }) {
  const id = useId();
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLDivElement>(null);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- the custom list replaces the native select only once hydrated
  useEffect(() => setReady(true), []);

  // Close on a press anywhere else.
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  const index = Math.max(0, OPTIONS.findIndex((o) => o.value === value));
  const show = () => {
    setActive(index);
    setOpen(true);
  };
  const choose = (i: number) => {
    onChange(OPTIONS[i].value);
    setOpen(false);
    field.current?.focus();
  };

  if (!ready) {
    return (
      <div className="cf-select">
        <select id="cf-to" name="to" value={value} onChange={(e) => onChange(e.target.value as Inbox)} className="cf-input">
          {OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}, {o.address}
            </option>
          ))}
        </select>
      </div>
    );
  }

  const onKey = (e: KeyboardEvent) => {
    const last = OPTIONS.length - 1;
    switch (e.key) {
      case "ArrowDown":
      case "ArrowUp": {
        e.preventDefault();
        if (!open) return show();
        const step = e.key === "ArrowDown" ? 1 : -1;
        setActive((a) => Math.min(last, Math.max(0, a + step)));
        return;
      }
      case "Home":
      case "End":
        if (!open) return;
        e.preventDefault();
        setActive(e.key === "Home" ? 0 : last);
        return;
      case "Enter":
      case " ":
        e.preventDefault();
        if (open) choose(active);
        else show();
        return;
      case "Escape":
        if (open) {
          e.preventDefault();
          setOpen(false);
        }
        return;
      case "Tab":
        if (open) choose(active);
        return;
      default:
        if (e.key.length === 1 && /\S/.test(e.key)) {
          const i = OPTIONS.findIndex((o) => o.label.toLowerCase().startsWith(e.key.toLowerCase()));
          if (i >= 0) {
            if (open) setActive(i);
            else onChange(OPTIONS[i].value);
          }
        }
    }
  };

  const current = OPTIONS[index];
  const listId = `${id}-list`;
  return (
    <div ref={box} className="cf-combo" data-open={open ? "" : undefined}>
      <input type="hidden" name="to" value={value} />
      <div
        ref={field}
        id="cf-to"
        role="combobox"
        tabIndex={0}
        aria-labelledby="cf-to-label cf-to"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        className="cf-input cf-combo-field"
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKey}
      >
        <span className="cf-combo-name">{current.label}</span>
        <span className="cf-combo-address">{current.address}</span>
        <span className="cf-combo-chevron" aria-hidden="true" />
      </div>
      <ul id={listId} role="listbox" aria-labelledby="cf-to-label" className="cf-combo-list" hidden={!open}>
        {OPTIONS.map((o, i) => (
          <li
            key={o.value}
            id={`${id}-${i}`}
            role="option"
            aria-selected={o.value === value}
            data-active={i === active ? "" : undefined}
            className="cf-combo-option"
            onPointerMove={() => setActive(i)}
            // Keep the focus on the field while choosing with the pointer.
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => choose(i)}
          >
            <span className="cf-combo-name">{o.label}</span>
            <span className="cf-combo-address">{o.address}</span>
            <svg className="cf-combo-check" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
              <path d="M3 8.5 6.5 12 13 4.5" />
            </svg>
          </li>
        ))}
      </ul>
    </div>
  );
}
