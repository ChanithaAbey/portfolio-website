import { SPARKLE_PATH } from "@/components/ui/Sparkle";

/**
 * A laurel wreath, as an engraver would cut it in one line: two stems that
 * cross at the foot and stay open at the top, and ten almond leaves a side,
 * each with its midrib, alternating out and in and smaller towards the top.
 * Generated (stalk, two curved sides to a fine point, the rib), then fixed
 * here. Every path has pathLength 1, so the controller draws each with one
 * stroke-dashoffset (LoaderGate.tsx): the stems first, then the leaves a pair
 * at a time, both sides at once, from the foot up (data-g).
 */
const VIEW = "0 0 180 180";
const STEMS = ["M106 167C99 163 90.3 158.8 81.4 157.3C75 156.3 68.8 154.1 63.1 150.9C57.3 147.6 52 143.4 47.3 138.2C42.7 133.1 38.7 127.2 35.6 120.6C32.6 114.1 30.4 107.1 29.1 99.7C27.9 92.4 27.7 84.9 28.4 77.5C29.2 70.1 30.9 62.9 33.6 56.1C36.2 49.4 39.8 43.1 44.1 37.6C48.4 32.1 53.4 27.4 59 23.6", "M74 167C81 163 89.7 158.8 98.6 157.3C105 156.3 111.2 154.1 116.9 150.9C122.7 147.6 128 143.4 132.7 138.2C137.3 133.1 141.3 127.2 144.4 120.6C147.4 114.1 149.6 107.1 150.9 99.7C152.1 92.4 152.3 84.9 151.6 77.5C150.8 70.1 149.1 62.9 146.4 56.1C143.8 49.4 140.2 43.1 135.9 37.6C131.6 32.1 126.6 27.4 121 23.6"];
const PAIRS = [
  ["M62.8 150.7L61.4 149C64.1 140 54.7 131.9 41.7 127.7C46 139.3 52.3 150.1 61.4 149Q53.6 140.2 46.2 132.3", "M117.2 150.7L118.6 149C127.9 150.3 134.5 139.7 138.3 127.7C125.8 132.3 116.1 140.3 118.6 149Q126.4 140.2 133.8 132.3"],
  ["M50.7 141.7L48.8 140.8C47.4 132.1 36 129 24.2 128.9C31.7 139 41.5 145.5 48.8 140.8Q38.7 136.2 29.5 131.7", "M129.3 141.7L131.2 140.8C138.6 145.8 148.5 139.5 155.8 128.9C144.2 129.6 132.7 132.4 131.2 140.8Q141.3 136.2 150.5 131.7"],
  ["M40.7 129.7L40.3 127.7C46.4 122 42.8 111.6 34.5 102.7C32.7 113.4 32.9 124.5 40.3 127.7Q38.2 117.5 36 108.1", "M139.3 129.7L139.7 127.7C147.4 124.6 147.8 113.5 145.5 102.7C137.7 111.6 133.9 122.1 139.7 127.7Q141.8 117.5 144 108.1"],
  ["M33.4 115.3L32.1 113.9C34.4 106.4 26.5 99.6 17.1 95C19.2 105.9 24.6 114.8 32.1 113.9Q25.9 106.4 20.2 99.3", "M146.6 115.3L147.9 113.9C155.6 115 161.2 106.3 162.9 95C153.9 100 145.9 106.6 147.9 113.9Q154.1 106.4 159.8 99.3"],
  ["M29.1 99.3L29.6 97.7C36.6 95.6 37.8 86 34.7 75.8C29.2 83.5 25 92.3 29.6 97.7Q31.9 88.9 33.8 80.7", "M150.9 99.3L150.4 97.7C155.3 92.2 151.2 83.4 145.3 75.8C142.6 85.9 143.7 95.5 150.4 97.7Q148.1 88.9 146.2 80.7"],
  ["M28.1 82.7L27.6 81.1C31.9 75.9 27.9 67.8 22 61C20 70.4 21.3 79.3 27.6 81.1Q25.1 73 23.1 65.4", "M151.9 82.7L152.4 81.1C159 79.4 160.4 70.5 158 61C152.5 68 148.3 76 152.4 81.1Q154.9 73 156.9 65.4"],
  ["M30.4 66.2L31.4 65C37.6 66.1 42.1 59.1 43.4 50.1C36.4 54 29.9 59.2 31.4 65Q36.5 59.1 40.9 53.5", "M149.6 66.2L148.6 65C150.3 59 143.9 53.7 136.6 50.1C138.2 58.9 142.6 65.9 148.6 65Q143.5 59.1 139.1 53.5"],
  ["M35.9 50.7L36.1 49.4C41.2 46.8 40.8 39.2 38.6 31.9C33.9 38.5 31.8 45.8 36.1 49.4Q36.9 42.2 37.9 35.7", "M144.1 50.7L143.9 49.4C148.4 45.8 146.5 38.4 141.4 31.9C139.5 39.2 139 46.8 143.9 49.4Q143.1 42.2 142.1 35.7"],
  ["M44.4 37.2L45.6 36.8C49.8 39.9 55.8 36.5 60.1 30.2C53.5 30.5 46.7 31.8 45.6 36.8Q51.6 34.3 57 31.8", "M135.6 37.2L134.4 36.8C133.4 31.6 126.6 30.2 119.9 30.2C124.3 36.2 130.3 39.7 134.4 36.8Q128.4 34.3 123 31.8"],
  ["M55.3 26.3L55.9 25.4C60.6 25.3 63.1 19.6 64.1 13.4C58.2 16.6 54 21.2 55.9 25.4Q59.1 20.4 62.2 16", "M124.7 26.3L124.1 25.4C126.1 21.1 122 16.4 115.9 13.4C117.2 19.4 119.5 25.2 124.1 25.4Q120.9 20.4 117.8 16"],
];

/**
 * The pre-loader, "ink on paper": a cobalt pen draws the wreath on the hero's
 * palest sky tone as the hero loads, a counter under it running 00 to 100;
 * at 100 the hero's own four-point star (the one over "Chanitha") settles in
 * its centre, then the wreath fades and the paper dissolves into the hero.
 * Rendered with the page so it paints before any script; its CSS and
 * controller are inline in <head> (LoaderGate.tsx). Hidden from assistive
 * technology: the page under it is already there to be read. The head script
 * draws on these elements before React hydrates, hence suppressHydrationWarning
 * on each it writes to.
 */
export function Loader() {
  return (
    <div className="ink" aria-hidden="true" suppressHydrationWarning>
      <div className="ink-mark">
        <svg className="ink-wreath" viewBox={VIEW} fill="none">
          {STEMS.map((d) => (
            <path key={d} d={d} pathLength={1} data-g={0} suppressHydrationWarning />
          ))}
          {PAIRS.map((pair, i) =>
            pair.map((d) => <path key={d} d={d} pathLength={1} data-g={i + 1} suppressHydrationWarning />),
          )}
        </svg>
        <svg className="ink-star" viewBox="0 0 100 100">
          <path d={SPARKLE_PATH} />
        </svg>
      </div>
      <span className="ink-count" />
    </div>
  );
}
