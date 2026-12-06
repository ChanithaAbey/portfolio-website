import localFont from "next/font/local";
import { IBM_Plex_Mono, Instrument_Serif, Newsreader } from "next/font/google";

// Display (Ruigslay, with automatic Kalnia fallback) is declared in app/globals.css
// as plain @font-face so a missing file falls through without breaking the build.
// Kalnia's @font-face comes from @fontsource-variable/kalnia (imported in layout).

export const switzer = localFont({
  src: [
    { path: "../public/fonts/switzer/Switzer-Regular.woff2", weight: "400", style: "normal" },
    { path: "../public/fonts/switzer/Switzer-Medium.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-switzer",
  display: "swap",
  preload: false,
  adjustFontFallback: "Arial",
});

export const instrument = Instrument_Serif({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-instrument",
  display: "swap",
  preload: false,
});

/** Body copy in the story sections (BRIEF-v2 2.4): a small bookish serif, 15 to 16 px. */
export const newsreader = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
  display: "swap",
  preload: false,
});

export const plexMono = IBM_Plex_Mono({
  weight: ["500"],
  subsets: ["latin"],
  variable: "--font-plex",
  display: "swap",
  preload: false,
  // The generated fallback is Arial at 134.6%, far wider than a monospace face in
  // uppercase labels, so labels rewrapped (and shifted the page) when Plex arrived.
  // "Plex Mono Fallback" (globals.css) is a local monospace face of the same advance.
  adjustFontFallback: false,
  fallback: ["Plex Mono Fallback", "ui-monospace", "monospace"],
});

export const fontVars = `${switzer.variable} ${instrument.variable} ${newsreader.variable} ${plexMono.variable}`;
