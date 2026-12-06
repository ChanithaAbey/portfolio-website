import { Hero } from "@/components/sections/Hero";
import { Origin } from "@/components/sections/Origin";
import { Feats } from "@/components/sections/Feats";
import { Labyrinth } from "@/components/sections/Labyrinth";
import { Voyage } from "@/components/sections/Voyage";
import { Instruments } from "@/components/sections/Instruments";
import { Wings } from "@/components/sections/Wings";
import { Colophon } from "@/components/sections/Colophon";
import { MotionLoader } from "@/components/effects/MotionLoader";

export default function Home() {
  return (
    <>
      <main id="main" className="home">
        <Hero />
        <Origin />
        <Feats />
        <Labyrinth />
        <Voyage />
        <Instruments />
        <Wings />
      </main>
      <Colophon />
      <MotionLoader />
    </>
  );
}
