import type { Metadata } from "next";
import { Art } from "@/components/effects/Art";
import { MeanderMaze } from "@/components/meander/Meander";
import { TransitionLink } from "@/components/transitions/TransitionLink";
import { ArrowRight } from "@/components/ui/icons";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Lost",
    description: "This page does not exist. Daedalus left a way out.",
  }),
  robots: { index: false },
};

export default function NotFound() {
  return (
    <main id="main" className="lost">
      <div className="wrap lost-grid">
        <div className="lost-art">
          <Art id="minotaur" eager />
        </div>
        <div className="lost-copy">
          <p className="t-label text-meta">404 / Labyrinth</p>
          <h1 className="t-section mt-4">Lost</h1>
          <p className="t-body mt-6 measure">You&apos;re in the labyrinth. Daedalus left a way out.</p>
          <MeanderMaze className="lost-maze mt-10" />
          <TransitionLink href="/" className="btn btn-primary mt-4" data-cursor="Open">
            Back to the start
            <ArrowRight />
          </TransitionLink>
        </div>
      </div>
    </main>
  );
}
