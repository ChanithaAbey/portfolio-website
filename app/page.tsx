import { Hero } from "@/components/sections/Hero";
import { Origin } from "@/components/sections/Origin";
import { Feats } from "@/components/sections/Feats";
import { Labyrinth } from "@/components/sections/Labyrinth";
import { Education } from "@/components/sections/Education";
import { Voyage } from "@/components/sections/Voyage";
import { Instruments } from "@/components/sections/Instruments";
import { Wings } from "@/components/sections/Wings";
import { Colophon } from "@/components/sections/Colophon";
import { MotionLoader } from "@/components/effects/MotionLoader";

import { Loader } from "@/components/effects/Loader";
import { homeMetadata, profileGraph } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";

export const metadata = homeMetadata;

export default function Home() {
  return (
    <>
      <JsonLd data={profileGraph()} />
      <Loader />
      <main id="main" className="home">
        <Hero />
        <Origin />
        <Feats />
        <Labyrinth />
        <Voyage />
        <Education />
        <Instruments />
        <Wings />
      </main>
      <Colophon />
      <MotionLoader />
    </>
  );
}
