"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { TransitionLink } from "@/components/transitions/TransitionLink";
import { sendContact, type ContactState, type Field } from "@/app/actions/contact";
import { useSound } from "@/components/sound/SoundProvider";
import { ArrowRight } from "@/components/ui/icons";
import { InboxSelect, type Inbox } from "./InboxSelect";

const initial: ContactState = { status: "idle" };

/**
 * One contact form (BRIEF-v2 section 10.4): name, email, an optional phone
 * number, the inbox it goes to (personal, or Opti5 Labs), and the message. It
 * posts to a server action, so it also works without JS. Errors are tied to
 * their fields; the status line is announced. A line above the send button
 * says what the details are used for and links the privacy notice.
 */
export function ContactForm() {
  const [state, action, pending] = useActionState(sendContact, initial);
  const { play } = useSound();
  const form = useRef<HTMLFormElement>(null);
  const status = useRef<HTMLParagraphElement>(null);
  const [to, setTo] = useState<Inbox>(state.values?.to ?? "personal");

  useEffect(() => {
    if (state.status === "fallback" && state.mailto) window.location.href = state.mailto;
    if (state.status === "sent") {
      form.current?.reset();
      // eslint-disable-next-line react-hooks/set-state-in-effect -- the form was reset after a send, so the inbox goes back with it
      setTo("personal");
      play("click");
    }
    if (state.status === "invalid") {
      const first = (["name", "email", "phone", "message"] as Field[]).find((f) => state.errors?.[f]);
      if (first) form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    } else if (state.status !== "idle") status.current?.focus();
  }, [state, play]);

  const sent = state.status === "sent";
  const v = sent ? undefined : state.values;
  const err = (f: Field) => state.errors?.[f];
  const described = (f: Field, extra?: string) => [err(f) ? `cf-${f}-error` : "", extra ?? ""].filter(Boolean).join(" ") || undefined;
  const error = (f: Field) =>
    err(f) ? (
      <p id={`cf-${f}-error`} className="cf-error">
        {err(f)}
      </p>
    ) : null;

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
            defaultValue={v?.name}
            aria-invalid={err("name") ? true : undefined}
            aria-describedby={described("name")}
            className="cf-input"
          />
          {error("name")}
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
            defaultValue={v?.email}
            aria-invalid={err("email") ? true : undefined}
            aria-describedby={described("email")}
            className="cf-input"
          />
          {error("email")}
        </div>
      </div>

      <div className="cf-row">
        <div className="cf-field">
          <label htmlFor="cf-phone" className="cf-label">
            Phone <span className="cf-optional">(optional)</span>
          </label>
          <input
            id="cf-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            maxLength={40}
            defaultValue={v?.phone}
            aria-invalid={err("phone") ? true : undefined}
            aria-describedby={described("phone")}
            className="cf-input"
          />
          {error("phone")}
        </div>
        <div className="cf-field">
          <label id="cf-to-label" htmlFor="cf-to" className="cf-label">
            Inbox
          </label>
          <InboxSelect value={to} onChange={setTo} />
        </div>
      </div>

      <div className="cf-field">
        <label htmlFor="cf-message" className="cf-label">
          Message
        </label>
        <textarea
          id="cf-message"
          name="message"
          required
          rows={5}
          maxLength={5000}
          defaultValue={v?.message}
          aria-invalid={err("message") ? true : undefined}
          aria-describedby={described("message")}
          className="cf-input cf-textarea"
        />
        {error("message")}
      </div>

      {/* Honeypot: hidden from people and from assistive tech; bots fill it in. */}
      <div className="cf-trap" aria-hidden="true">
        <label htmlFor="cf-website">Website</label>
        <input id="cf-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="cf-foot">
        <p id="cf-privacy" className="cf-privacy">
          Your details are used only to reply to you, and are not kept on this site.{" "}
          <TransitionLink href="/privacy" className="link">
            Privacy notice
          </TransitionLink>
        </p>
        <button type="submit" className="cf-send" disabled={pending} aria-disabled={pending} aria-describedby="cf-privacy">
          {pending ? "Sending" : "Send message"}
          <span className="cf-send-arrow" aria-hidden="true">
            <ArrowRight />
          </span>
        </button>
      </div>
      <p id="cf-status" ref={status} tabIndex={-1} role="status" className="cf-status" data-state={state.status}>
        {sent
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
    </form>
  );
}
