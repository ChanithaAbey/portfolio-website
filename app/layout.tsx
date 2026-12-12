import type { Metadata, Viewport } from "next";
import { preload } from "react-dom";
import { Analytics } from "@vercel/analytics/next";
import "@fontsource-variable/kalnia";
import "lenis/dist/lenis.css";
import "./globals.css";
import "./site.css";
import "./sections.css";
import "./poster.css";
import "./hero.css";
import "./portico.css";
import "./education.css";
import { fontVars } from "@/lib/fonts";
import CustomCursor from "@/components/cursor/CustomCursor";
import { themeScript } from "@/lib/theme";
import { porticoImage, porticoScript } from "@/components/effects/LoaderGate";
import { baseMetadata, personJsonLd } from "@/lib/seo";
import { SoundProvider } from "@/components/sound/SoundProvider";
import { TransitionProvider } from "@/components/transitions/TransitionProvider";
import { Nav } from "@/components/nav/Nav";
import { Chrome } from "@/components/effects/Chrome";
import { SkipLink } from "@/components/ui/SkipLink";

export const metadata: Metadata = baseMetadata;

export const viewport: Viewport = {
  themeColor: "#5068C6", // the Day sky top; Switches syncs it to Night
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  // One preload for the display face (a literal <link> was emitted twice).
  preload("/fonts/ruigslay/Ruigslay.woff2", { as: "font", type: "font/woff2", crossOrigin: "" });
  return (
    <html lang="en-GB" data-theme="day" className={fontVars} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script dangerouslySetInnerHTML={{ __html: `if(document.documentElement.dataset.loading==="in"){const print=document.createElement("link");print.rel="preload";print.as="image";print.href="${porticoImage}";print.fetchPriority="high";document.head.append(print)}` }} />
        <script dangerouslySetInnerHTML={{ __html: porticoScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
      </head>
      <body>
        <CustomCursor />
        {/* The contour-line field behind everything (BRIEF-v2 2.1). */}
        <div className="contours" aria-hidden="true">
          <div className="contours-field" />
        </div>
        <SoundProvider>
          <TransitionProvider>
            <SkipLink />
            <Nav />
            {children}
            <Chrome />
          </TransitionProvider>
        </SoundProvider>
        {process.env.VERCEL ? <Analytics /> : null}
      </body>
    </html>
  );
}
