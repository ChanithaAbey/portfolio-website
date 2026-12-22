import type { ReactNode } from "react";
import { TransitionLink } from "@/components/transitions/TransitionLink";

/**
 * An answer's text as elements: paragraphs, "- " lists, bold and links, and
 * nothing else. It is built as React nodes, never as HTML, and a link is live
 * only if it goes somewhere the site itself links to.
 */
const HOSTS = [
  "chanitha.com",
  "opti5labs.com",
  "opti-learn.com",
  "yarn-os.com",
  "cal.com",
  "linkedin.com",
  "github.com",
  "kaggle.com",
  "youtube.com",
  "miro.com",
  "lablab.build",
];

const INLINE = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)|\b([\w.+-]+@[\w-]+\.[\w.-]*\w)/g;

function trusted(href: string) {
  try {
    const { protocol, hostname } = new URL(href);
    return protocol === "https:" && HOSTS.some((h) => hostname === h || hostname.endsWith(`.${h}`));
  } catch {
    return false;
  }
}

function AnswerLink({ href, children, onNavigate }: { href: string; children: ReactNode; onNavigate: () => void }) {
  // The site's own address, however the model wrote it.
  const path = href.replace(/^https:\/\/(?:www\.)?chanitha\.com(?=\/|$)/, "") || "/";
  if (/^\/(?!\/)/.test(path)) {
    return /\.\w+$/.test(path) ? (
      <a className="link" href={path} download>
        {children}
      </a>
    ) : (
      <TransitionLink className="link" href={path} prefetch={false} onClick={onNavigate}>
        {children}
      </TransitionLink>
    );
  }
  if (/^mailto:[^?]+$/.test(href)) {
    return (
      <a className="link" href={href}>
        {children}
      </a>
    );
  }
  if (!trusted(href)) return children;
  return (
    <a className="link" href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

function inline(text: string, onNavigate: () => void): ReactNode[] {
  const out: ReactNode[] = [];
  let from = 0;
  for (const m of text.matchAll(INLINE)) {
    out.push(text.slice(from, m.index));
    from = m.index + m[0].length;
    const [, bold, label, href, email] = m;
    if (bold) out.push(<strong key={m.index}>{inline(bold, onNavigate)}</strong>);
    else
      out.push(
        <AnswerLink key={m.index} href={href ?? `mailto:${email}`} onNavigate={onNavigate}>
          {label ?? email}
        </AnswerLink>,
      );
  }
  // While the words are still arriving, a link shows as its label until its address is in.
  out.push(text.slice(from).replace(/\[([^\]]*)(?:\]\([^)]*)?$/, "$1").replace(/\*\*(?=[^*]*$)/, ""));
  return out;
}

export function Answer({ text, onNavigate }: { text: string; onNavigate: () => void }) {
  const blocks: { list: boolean; lines: string[] }[] = [];
  let gap = true;
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) {
      gap = true;
      continue;
    }
    const item = line.match(/^(?:[-*\u2022]|\d+[.)])\s+(.*)$/);
    const last = blocks.at(-1);
    // A list goes on across blank lines; a paragraph ends at one.
    if (last && last.list === !!item && (item || !gap)) last.lines.push(item ? item[1] : line);
    else blocks.push({ list: !!item, lines: [item ? item[1] : line.replace(/^#+\s+/, "")] });
    gap = false;
  }
  return blocks.map((b, i) =>
    b.list ? (
      <ul key={i}>
        {b.lines.map((l, j) => (
          <li key={j}>{inline(l, onNavigate)}</li>
        ))}
      </ul>
    ) : (
      <p key={i}>{inline(b.lines.join(" "), onNavigate)}</p>
    ),
  );
}
