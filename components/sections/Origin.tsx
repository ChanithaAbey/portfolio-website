import { about, sections } from "@/content/profile";
import { getPhoto } from "@/lib/photos";
import { Callout } from "@/components/poster/Callout";
import { Medallion } from "@/components/poster/Medallion";
import { Panel } from "@/components/poster/Panel";
import { Pedestal } from "@/components/poster/Pedestal";
import { PhotoMedallion } from "@/components/poster/PhotoMedallion";
import { Silhouette } from "@/components/poster/Silhouette";
import { AthenaStage } from "./AthenaStage";

/**
 * About: Athena (BRIEF-v2 section 6), built like the reference poster. Athena
 * stands on an Ionic pedestal in front of the title, with the portrait and the
 * owl coin in medallions beside her, vase silhouettes at the column's foot, the
 * lead on a cobalt panel, and four narrow columns whose chevrons point at her.
 * A neutral ground (BRIEF-v2.1 section 3): paper by day, black by night.
 */
export function Origin() {
  const s = sections.about;
  const portrait = getPhoto("portrait");
  const [studying, building, contributing, leading] = about.columns;
  return (
    <section id={s.id} className="section about" data-ground="neutral" aria-labelledby={`${s.id}-title`} tabIndex={-1}>
      <div className="wrap about-stage">
        <h2 id={`${s.id}-title`} className="t-display about-title">
          {s.title}
        </h2>

        <div className="about-figure">
          <Pedestal statue="athena-scan" figure={<AthenaStage />} width={360} column={1.05} className="about-pedestal" />
          <div className="about-sils" aria-hidden="true">
            <Silhouette name="kitharode" height={124} className="about-sil about-sil-a" />
            <Silhouette name="komast-dancer" height={92} className="about-sil about-sil-b" flip />
            <Silhouette name="komast-runner" height={98} className="about-sil about-sil-c" />
          </div>
        </div>

        <div className="about-lead" data-about-col>
          <Panel className="about-panel">
            <p className="t-serif about-lead-text">{about.lead}</p>
          </Panel>
        </div>

        <div className="about-portrait" data-medallion="0.9">
          {portrait ? <PhotoMedallion photo={portrait} size={250} /> : null}
        </div>

        <div className="about-col about-col-studying" data-about-col>
          <Callout heading={studying.heading} point="right">
            <p>{studying.body}</p>
          </Callout>
        </div>

        <div className="about-col about-col-building" data-about-col>
          <Callout heading={building.heading} point="left">
            <p>{building.body}</p>
          </Callout>
        </div>

        <div className="about-coin" data-medallion="1.12" aria-hidden="true">
          <Medallion art="owl-coin" size={132} spill={0.8} />
        </div>

        <div className="about-col about-col-contributing" data-about-col>
          <Callout heading={contributing.heading} point="right">
            <p>{contributing.body}</p>
          </Callout>
        </div>

        <div className="about-col about-col-leading" data-about-col>
          <Callout heading={leading.heading} point="left">
            <p>{leading.body}</p>
          </Callout>
        </div>
      </div>
    </section>
  );
}
