"use server";

import { headers } from "next/headers";
import { Resend } from "resend";
import { contact } from "@/content/profile";

/**
 * The contact form (BRIEF-v2 section 10.4). One form: name, email, an optional
 * phone number and the message; the inbox choice (personal, or Opti5 Labs)
 * decides which address receives it. What it does with the data is set out
 * in the privacy notice (app/privacy/page.tsx): keep the two in step. Sent through Resend when
 * RESEND_API_KEY and CONTACT_FROM are set (see README.md); otherwise the
 * visitor's own mail app opens with the message filled in.
 */

export type Field = "name" | "email" | "phone" | "message";
export type ContactState = {
  status: "idle" | "sent" | "invalid" | "error" | "limited" | "fallback";
  errors?: Partial<Record<Field, string>>;
  /** What was typed, so a failed send keeps it (also without JS). */
  values?: { name: string; email: string; phone: string; to: "personal" | "projects"; message: string };
  /** For the fallback: a mailto link with the message filled in. */
  mailto?: string;
};

const ADDRESS = { personal: contact.personal.email, projects: contact.projects.email } as const;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/** Optional: digits with the usual separators and an optional leading +. */
const PHONE = /^\+?[\d\s().-]{6,24}$/;

/** A small in-memory rate limit: three messages per address per ten minutes, per server instance. */
const WINDOW_MS = 10 * 60 * 1000;
const LIMIT = 3;
const sent = new Map<string, number[]>();
function limited(key: string) {
  const now = Date.now();
  const recent = (sent.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= LIMIT) {
    sent.set(key, recent);
    return true;
  }
  recent.push(now);
  sent.set(key, recent);
  // Keep the map small on a long-lived server.
  if (sent.size > 500) for (const [k, v] of sent) if (!v.some((t) => now - t < WINDOW_MS)) sent.delete(k);
  return false;
}

const text = (v: FormDataEntryValue | null, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const signature = (v: { name: string; email: string; phone: string }) => [v.name, v.email, v.phone].filter(Boolean).join("\n");

export async function sendContact(_prev: ContactState, form: FormData): Promise<ContactState> {
  const values = {
    name: text(form.get("name"), 120),
    email: text(form.get("email"), 200),
    phone: text(form.get("phone"), 40),
    to: form.get("to") === "projects" ? ("projects" as const) : ("personal" as const),
    message: text(form.get("message"), 5000),
  };

  // Honeypot: a field people never see. Anything in it is a bot; say thanks and drop it.
  if (text(form.get("website"), 200)) return { status: "sent" };

  const errors: ContactState["errors"] = {};
  if (!values.name) errors.name = "Please add your name.";
  if (!EMAIL.test(values.email)) errors.email = "Please add an email address I can reply to.";
  if (values.phone && !PHONE.test(values.phone)) errors.phone = "Please check the number, or leave it empty.";
  if (values.message.length < 10) errors.message = "Please write a little more (at least 10 characters).";
  if (Object.keys(errors).length) return { status: "invalid", errors, values };

  const to = ADDRESS[values.to];
  const subject = `Message from ${values.name} (chanitha.com)`;
  const key = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM;
  if (!key || !from) {
    const mailto = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`${values.message}\n\n${signature(values)}`)}`;
    return { status: "fallback", mailto, values };
  }

  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "unknown";
  if (limited(ip)) return { status: "limited", values };

  try {
    const { error } = await new Resend(key).emails.send({
      from,
      to,
      replyTo: values.email,
      subject,
      text: `${values.message}\n\n${signature(values)}\n\nSent to the ${values.to === "projects" ? "projects" : "personal"} address from the form on chanitha.com.`,
    });
    if (error) throw new Error(error.message);
    return { status: "sent" };
  } catch (e) {
    console.error("contact form: send failed", e);
    return { status: "error", values };
  }
}
