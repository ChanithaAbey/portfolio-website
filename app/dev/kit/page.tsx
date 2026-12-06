import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Art } from "@/components/effects/Art";
import { Callout } from "@/components/poster/Callout";
import { Chevron } from "@/components/poster/Chevron";
import { LabelTab } from "@/components/poster/LabelTab";
import { Medallion } from "@/components/poster/Medallion";
import { NumberDot } from "@/components/poster/NumberDot";
import { Panel } from "@/components/poster/Panel";
import { Pedestal } from "@/components/poster/Pedestal";
import { Print } from "@/components/poster/Print";
import { Silhouette } from "@/components/poster/Silhouette";
import { getPhoto } from "@/lib/photos";
import { CtaLink } from "@/components/ui/CtaLink";
import type { CSSProperties } from "react";

/** The new cobalt (BRIEF-v2.1 2) and the two alternatives, each on a full blue ground. */
const COBALTS = [
  { hex: "#3752BE", deep: "#2B42A0", note: "Chosen: same hue, about 55% saturation. 6.8:1 with white." },
  { hex: "#3B52B0", deep: "#2E4190", note: "Alternative: a little greyer. 7.0:1 with white." },
  { hex: "#3F54A6", deep: "#314288", note: "Alternative: the most faded. 6.9:1 with white." },
];

/**
 * Hidden design-system page (BRIEF-v2 step 3): each piece next to a crop of the
 * reference. Development only: production answers 404, and it is never indexed.
 */
export const metadata: Metadata = { title: "Kit", robots: { index: false, follow: false } };

function Row({ title, refs, children }: { title: string; refs: string[]; children: ReactNode }) {
  return (
    <section className="kit-row">
      <LabelTab>{title}</LabelTab>
      <div className="kit-pair">
        <div className="kit-ours">{children}</div>
        <div className="kit-refs">
          {refs.map((r) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={r} src={`/dev/kit/ref/${r}`} alt={`Reference crop: ${r}`} className="kit-ref" />
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Kit() {
  if (process.env.NODE_ENV === "production") notFound();
  const portrait = getPhoto("portrait");
  const ranking = getPhoto("ieeextreme-ranking");
  return (
    <main id="main" className="wrap kit">
      <h1 className="t-section t-display">Kit</h1>
      <p className="t-book mt-4">Switch Day and Night with the toggle in the nav. Reference crops: Day on the right poster, Night on the left.</p>

      <section className="kit-row">
        <LabelTab>Cobalt: chosen and alternatives</LabelTab>
        <p className="t-book mt-3">To switch, change --cobalt and --cobalt-deep in app/globals.css.</p>
      </section>
      {COBALTS.map((c) => (
        <section
          key={c.hex}
          data-ground="blue"
          className="kit-cobalt"
          style={{ "--cobalt": c.hex, "--cobalt-deep": c.deep } as CSSProperties}
        >
          <div className="kit-cobalt-text">
            <p className="t-section t-display">{c.hex}</p>
            <p className="t-book">{c.note} White body text sits on it at 15 to 16 px, as on the Achievements and Experience grounds.</p>
            <div className="mt-4 flex gap-3">
              <CtaLink href="#" variant="primary">Book a Call</CtaLink>
              <CtaLink href="#" variant="ghost">Download CV</CtaLink>
            </div>
          </div>
          <Medallion art="amphora" size={200} />
        </section>
      ))}

      <Row title="Display type" refs={["type"]}>
        <p className="t-wordmark t-display">Chanitha</p>
      </Row>

      <Row title="Ground: paper and contour field" refs={["contour"]}>
        <p className="t-book">The page ground is the field itself: marble paper by day, obsidian at night, alternating with full blue grounds; the moving grain over all of it and contour lines drifting behind everything.</p>
      </Row>

      <Row title="Callout columns" refs={["callout"]}>
        <div className="poster-grid">
          <div className="col-span-12 md:col-span-4">
            <Callout heading="Studying" point="right" source="Informatics Institute of Technology">
              BEng (Hons) Software Engineering at the <b>University of Westminster</b>, through IIT in Colombo.
            </Callout>
          </div>
          <div className="col-span-12 md:col-span-4">
            <Callout heading="Building" point="up" align="right">
              Co-founder of <b>Opti5 Labs</b>. Software for schools and factories, built from first principles.
            </Callout>
          </div>
          <div className="col-span-12 md:col-span-4">
            <Callout heading="Contributing" point="left">
              Merged fixes in QuantLib, Ollama, Kubernetes and Apache Arrow.
            </Callout>
          </div>
        </div>
      </Row>

      <Row title="Chevrons" refs={["chevron"]}>
        <div className="flex items-center gap-6">
          <Chevron dir="up" />
          <Chevron dir="right" />
          <Chevron dir="down" />
          <Chevron dir="left" />
          <Chevron dir="right" boxed />
        </div>
      </Row>

      <Row title="Panel" refs={["panel", "night-panel"]}>
        <Panel>
          <p>
            <b>Chanitha</b> studies software engineering in Colombo and builds with a small team at Opti5 Labs. The work spans finance libraries, classroom tools and factory software.
          </p>
        </Panel>
      </Row>

      <Row title="Medallions" refs={["medallion-mask", "medallion-kylix", "night-medallion"]}>
        <div className="flex flex-wrap items-center gap-8">
          <Medallion art="mask" size={180} spill={0.95} />
          <Medallion art="kylix" size={180} spill={1.3} />
          <Medallion art="owl-cup" size={150} spill={1.05} />
          <Medallion art="coin-herakles" size={130} spill={0.86} />
          <Medallion art="wreath" size={160} spill={1.1} />
        </div>
      </Row>

      <Row title="Statue on a pedestal, with silhouettes" refs={["pedestal", "night-pedestal", "silhouettes"]}>
        <div className="kit-stage">
          <Pedestal statue="athena" width={300} column={0.8} eager />
          <div className="kit-sils">
            <Silhouette name="kitharode" height={130} />
            <Silhouette name="komast-dancer" height={90} />
            <Silhouette name="komast-runner" height={100} flip />
          </div>
        </div>
      </Row>

      <Row title="Framed prints" refs={[]}>
        <div className="flex flex-wrap items-start gap-10">
          {portrait ? <Print photo={portrait} width={280} tilt={-2.5} /> : null}
          {ranking ? <Print photo={ranking} width={360} tilt={1.5} /> : null}
        </div>
      </Row>

      <Row title="Label tab" refs={["tab"]}>
        <LabelTab>Parts of the forge</LabelTab>
      </Row>

      <Row title="Engraving panorama with numbered dots" refs={["engraving", "night-engraving"]}>
        <div className="relative">
          <Art id="temple-band" decorative />
          <NumberDot n={1} x="38%" y="42%" label="Portico" />
          <NumberDot n={2} x="56%" y="30%" label="Entablature" />
          <NumberDot n={3} x="70%" y="64%" label="Steps" />
        </div>
      </Row>

      <Row title="Silhouette set" refs={[]}>
        <div className="flex flex-wrap items-end gap-8">
          <Silhouette name="runners" height={110} />
          <Silhouette name="kitharode" height={140} />
          <Silhouette name="komast-runner" height={110} />
          <Silhouette name="komast-dancer" height={100} />
        </div>
      </Row>
    </main>
  );
}
