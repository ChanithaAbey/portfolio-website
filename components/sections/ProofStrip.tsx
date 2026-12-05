import { Fragment } from "react";
import { proofStrip } from "@/content/profile";
import { Sparkle } from "@/components/ui/Sparkle";

function Row({ hidden = false }: { hidden?: boolean }) {
  return (
    <ul className="marquee-row" aria-hidden={hidden || undefined}>
      {proofStrip.map((g) => (
        <Fragment key={g.label}>
          <li className="t-label text-meta marquee-group">{g.label}</li>
          {g.items.map((item) => (
            <li key={item} className="marquee-item">
              <span>{item}</span>
              <Sparkle className="marquee-spark" />
            </li>
          ))}
        </Fragment>
      ))}
    </ul>
  );
}

/** Names set in type, not logos. Slow marquee; static wrapped row under reduced motion. */
export function ProofStrip() {
  return (
    <section className="proof rule-t rule-b" aria-label="Credentials">
      <div className="marquee">
        <div className="marquee-track">
          <Row />
          <Row hidden />
        </div>
      </div>
    </section>
  );
}
