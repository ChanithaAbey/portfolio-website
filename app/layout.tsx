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
import { imagesScript, porticoCss, porticoScript } from "@/components/effects/LoaderGate";
import { baseMetadata } from "@/lib/seo";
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
  // <meta name="color-scheme" content="only light">: the page is drawn light
  // and darkens only by its own Night switch. "only" is what opts it out of
  // the browsers' automatic darkening (Chrome's auto dark theme on Android,
  // Samsung Internet's dark mode); a plain "light" does not.
  colorScheme: "only light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  // One preload for the display face (a literal <link> was emitted twice).
  preload("/fonts/ruigslay/Ruigslay.woff2", { as: "font", type: "font/woff2", crossOrigin: "" });
  return (
    <html lang="en-GB" data-theme="day" className={fontVars} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {/* The portico plate's own CSS: inline, so its first frame needs nothing from the network. */}
        <style dangerouslySetInnerHTML={{ __html: porticoCss }} />
        <script dangerouslySetInnerHTML={{ __html: porticoScript }} />
        <script dangerouslySetInnerHTML={{ __html: imagesScript }} />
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
