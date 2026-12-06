"use client";

import { useActionState, useEffect, useRef } from "react";
import { sendContact, type ContactState, type Field } from "@/app/actions/contact";
import { contact } from "@/content/profile";
import { useSound } from "@/components/sound/SoundProvider";
import { ArrowRight } from "@/components/ui/icons";

const initial: ContactState = { status: "idle" };

/**
 * One contact form (BRIEF-v2 section 10.4): name, email, Personal / Projects,
 * and the message. It posts to a server action, so it also works without JS.
 * Errors are tied to their fields; the status line is announced.
 */
export function ContactForm() {
  const [state, action, pending] = useActionState(sendContact, initial);
  const { play } = useSound();
  const form = useRef<HTMLFormElement>(null);
  const status = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (state.status === "fallback" && state.mailto) window.location.href = state.mailto;
    if (state.status === "sent") {
      form.current?.reset();
      play("click");
    }
    if (state.status === "invalid") {
      const first = (["name", "email", "message"] as Field[]).find((f) => state.errors?.[f]);
      if (first) form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    } else if (state.status !== "idle") status.current?.focus();
  }, [state, play]);

  const v = state.values;
  const err = (f: Field) => state.errors?.[f];
  const described = (f: Field) => (err(f) ? `cf-${f}-error` : undefined);
  const to = state.status === "sent" ? "personal" : (v?.to ?? "personal");

  return (
    <form ref={form} action={action} className="cf" noValidate aria-describedby="cf-status">
      <div className="cf-row">
        <div className="cf-field">
          <label htmlFor="cf-name" className="cf-label">
            Name
          </label>
          <input
            id="cf-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            maxLength={120}
            defaultValue={state.status === "sent" ? "" : v?.name}
            aria-invalid={err("name") ? true : undefined}
            aria-describedby={described("name")}
            className="cf-input"
          />
          {err("name") ? (
            <p id="cf-name-error" className="cf-error">
              {err("name")}
            </p>
          ) : null}
        </div>
        <div className="cf-field">
          <label htmlFor="cf-email" className="cf-label">
            Email
          </label>
          <input
            id="cf-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={200}
            defaultValue={state.status === "sent" ? "" : v?.email}
            aria-invalid={err("email") ? true : undefined}
            aria-describedby={described("email")}
            className="cf-input"
          />
          {err("email") ? (
            <p id="cf-email-error" className="cf-error">
              {err("email")}
            </p>
          ) : null}
        </div>
      </div>

      <fieldset className="cf-to">
        <legend className="cf-label">Send to</legend>
        <div className="cf-toggle">
          {(
            [
              ["personal", "Personal", contact.personal.email],
              ["projects", "Projects", contact.projects.email],
            ] as const
          ).map(([value, label, address]) => (
            <label key={value} className="cf-option">
              <input type="radio" name="to" value={value} defaultChecked={to === value} className="cf-radio" />
              <span className="cf-option-face">
                {label}
                <span className="cf-option-address t-mono">{address}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="cf-field">
        <label htmlFor="cf-message" className="cf-label">
          Message
        </label>
        <textarea
          id="cf-message"
          name="message"
          required
          rows={6}
          maxLength={5000}
          defaultValue={state.status === "sent" ? "" : v?.message}
          aria-invalid={err("message") ? true : undefined}
          aria-describedby={described("message")}
          className="cf-input cf-textarea"
        />
        {err("message") ? (
          <p id="cf-message-error" className="cf-error">
            {err("message")}
          </p>
        ) : null}
      </div>

      {/* Honeypot: hidden from people and from assistive tech; bots fill it in. */}
      <div className="cf-trap" aria-hidden="true">
        <label htmlFor="cf-website">Website</label>
        <input id="cf-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="cf-foot">
        <button type="submit" className="btn btn-primary cf-send" disabled={pending} aria-disabled={pending}>
          {pending ? "Sending" : "Send message"}
          <ArrowRight />
        </button>
        <p id="cf-status" ref={status} tabIndex={-1} role="status" className="cf-status" data-state={state.status}>
          {state.status === "sent"
            ? "Sent. Thank you, I will reply by email."
            : state.status === "fallback"
              ? (
                <>
                  Your mail app should open with the message filled in. If it does not,{" "}
                  <a className="link" href={state.mailto}>
                    open it here
                  </a>
                  .
                </>
              )
              : state.status === "limited"
                ? "That is a few messages in a short time. Please try again in a few minutes, or write by email."
                : state.status === "error"
                  ? "The message did not send. Please try again, or write by email."
                  : state.status === "invalid"
                    ? "Please check the fields marked above."
                    : ""}
        </p>
      </div>
    </form>
  );
}
