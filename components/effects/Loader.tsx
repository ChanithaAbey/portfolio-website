import { PorticoHydrate } from "./PorticoHydrate";

/** A scale drawing of the portico. Its open bay is exactly the landscape's aspect ratio. */
function Portico() {
  return (
    <svg className="portico-elevation" viewBox="0 0 420 326" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true">
      <defs>
        <pattern id="portico-hatch" width="3.5" height="3.5" patternUnits="userSpaceOnUse">
          <path d="M-1 1 1-1M0 3.5 3.5 0M2.5 4.5 4.5 2.5" opacity=".45" strokeWidth=".65" />
        </pattern>
      </defs>
      <g fill="var(--plate-paper)">
        <path d="M5 75 210 5 415 75 412 80H8Z" />
        <path d="M20 72 210 12 400 72ZM42 68 210 18 378 68Z" fill="url(#portico-hatch)" fillRule="evenodd" />
        <path d="M9 80h402v8H9z M16 88h388v15H16z M11 103h398v5H11z" />
        {Array.from({ length: 15 }, (_, i) => (
          <path key={i} d={`M${24 + i * 26} 89v12m3-12v12m3-12v12`} />
        ))}
        {[26, 354].map((x) => (
          <g key={x} transform={`translate(${x} 0)`}>
            <path d="M-5 108h50v6H-5z M-2 114h44q-1 6-8 9H6q-7-3-8-9Z M5 123h30v5H5z" />
            <path d="M6 128h28l4 162H2Z" />
            <path d="M25 129h8l4 160H27Z" stroke="none" fill="url(#portico-hatch)" />
            {Array.from({ length: 6 }, (_, i) => (
              <path key={i} opacity=".75" strokeWidth=".9" d={`M${7 + i * 5} 129l${(i - 2.5) * 1.35} 160`} />
            ))}
            <path d="M0 290h40v5H0z M-4 295h48v5H-4z" />
          </g>
        ))}
        <path d="M17 300h386v6H17z M10 306h400v6H10z M2 312h416v6H2z" />
        <path d="M18 304h384M11 310h398M3 316h414" opacity=".45" strokeWidth=".7" />
      </g>
      <g className="portico-anthemion" transform="translate(210 60)" strokeWidth="1.35" strokeLinejoin="round">
        <path d="M0 0Q-6-15 0-28Q6-15 0 0Zm-3-1q-13-7-14-21Q-7-19-3-1Zm6 0q13-7 14-21Q7-19 3-1ZM-7 0q-16-2-20-13Q-15-13-7 0Zm14 0q16-2 20-13Q15-13 7 0Z" />
        <path d="M-3 2q-10 5-23 0t-16 1q-2 5 4 4m41-5q10 5 23 0t16 1q2 5-4 4" />
      </g>
    </svg>
  );
}

/**
 * One leaf of the temple doors, drawn like the elevation: a stile frame, a tall
 * and a short sunk panel with hatched bevels, and a ring knocker at the meeting
 * stile. The right leaf is the left one mirrored (portico.css in LoaderGate.tsx).
 */
function Leaf({ side }: { side: "left" | "right" }) {
  const left = side === "left";
  return (
    <i className={`portico-leaf portico-leaf-${side}`}>
      <svg viewBox="0 0 146 194" preserveAspectRatio="none" aria-hidden="true">
        {left ? (
          <defs>
            <pattern id="portico-door-hatch" width="3.2" height="3.2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <path d="M0 0v3.2" strokeWidth=".6" />
            </pattern>
          </defs>
        ) : null}
        <path className="portico-bevel" d="M19 19h108v98H19ZM27 27v82h92V27ZM19 131h108v44H19ZM27 139v28h92v-28Z" />
        <path d="M7 7h132v180H7ZM19 19h108v98H19ZM27 27h92v82H27ZM19 131h108v44H19ZM27 139h92v28H27Z" />
        <path className="portico-fine" d="M19 19l8 8m100-8-8 8M19 117l8-8m100 8-8-8M19 131l8 8m100-8-8 8M19 175l8-8m100 8-8-8" />
        <path d="M145.5 0v194" />
        <circle cx="131" cy="111" r="2.4" />
        <circle cx="131" cy="121" r="7.5" />
        <circle className="portico-fine" cx="131" cy="121" r="5" />
      </svg>
    </i>
  );
}

/** "Prologue" in Ruigslay, cut to outlines (HarfBuzz-shaped, kerned), so the plate needs no font file. */
const PROLOGUE =
  "M328 62Q364 62 388 62Q412 63 444 66Q475 68 495 72Q515 76 540 84Q564 92 579 103Q594 114 610 130Q625 147 633 168Q641 190 646 218Q652 246 652 281Q652 329 638 366Q624 403 602 426Q579 448 548 462Q516 477 484 482Q453 488 417 488Q292 487 256 384V650Q256 708 274 728Q293 749 331 749V762H10V749Q47 749 66 728Q84 708 84 650V174Q84 116 66 96Q47 75 10 75V62ZM364 433Q415 432 448 398Q480 364 480 281Q480 75 328 75Q294 75 275 96Q256 118 256 174V301Q256 360 285 396Q314 433 364 433ZM1548 295Q1629 377 1629 494Q1629 610 1548 692Q1466 773 1350 773Q1233 773 1152 692Q1070 610 1070 494Q1070 377 1151 295Q1152 294 1175 276Q1166 265 1148 256Q1130 248 1106 244Q1083 240 1058 242Q1033 244 1008 258Q984 272 965 296Q946 320 934 362Q922 405 922 462V649Q922 707 940 728Q959 748 997 748V761H676V748Q713 748 732 728Q750 707 750 649V338Q750 280 732 260Q713 239 676 239V226H810Q869 226 890 208Q910 189 910 152H922V331Q938 272 980 243Q1023 214 1105 214H1330L1326 216Q1356 213 1386 217Q1416 221 1444 230Q1473 240 1499 256Q1525 273 1548 295ZM1538 683Q1571 650 1538 573Q1505 496 1426 417Q1348 338 1270 305Q1193 272 1161 304Q1129 336 1162 415Q1196 494 1275 573Q1354 651 1430 683Q1507 715 1538 683ZM1944 762H1623V749Q1660 749 1678 728Q1697 708 1697 650V586Q1697 544 1712 512Q1726 479 1748 460Q1770 442 1798 430Q1825 418 1852 412Q1879 407 1902 404Q1924 400 1938 396Q1952 392 1952 386Q1952 378 1912 372Q1872 367 1824 363Q1777 359 1737 344Q1697 328 1697 303V197Q1697 139 1678 118Q1660 98 1623 98V85H1757Q1816 85 1836 66Q1857 48 1857 11H1869V303Q1869 328 1884 342Q1899 356 1917 358Q1935 361 1950 368Q1965 374 1965 386Q1965 396 1955 402Q1945 407 1931 414Q1917 422 1903 436Q1889 451 1879 490Q1869 528 1869 586V650Q1869 708 1888 728Q1906 749 1944 749ZM2557 494Q2557 610 2475 692Q2393 773 2276 773Q2160 773 2078 692Q1997 610 1997 494Q1997 377 2078 296Q2160 214 2276 214Q2393 214 2475 296Q2557 377 2557 494ZM2203 573Q2281 651 2358 683Q2434 715 2466 683Q2498 650 2466 573Q2433 496 2354 417Q2275 338 2198 305Q2120 272 2088 304Q2056 336 2090 415Q2124 494 2203 573ZM3802 649Q3802 707 3820 728Q3839 748 3876 748V761H3630V683Q3613 729 3575 752Q3537 774 3489 774Q3400 774 3351 733Q3302 692 3285 605L3234 339Q3222 277 3208 258Q3193 239 3160 239V226H3230Q3210 206 3182 202Q3155 198 3122 214Q3090 231 3064 267Q3057 277 3051 288Q3072 305 3073 306Q3152 386 3152 500Q3152 614 3073 694Q3015 752 2934 768Q2854 785 2782 756Q2754 761 2740 784Q2726 807 2727 832Q2728 856 2744 876Q2759 896 2786 896Q2809 896 2842 880Q2876 864 2906 844Q2936 825 2982 808Q3029 792 3077 792Q3122 792 3145 837Q3172 893 3134 952Q3073 1050 2880 1071Q2836 1075 2786 1075H2675L2651 955H2664Q2671 985 2694 1010Q2716 1036 2741 1048Q2766 1061 2786 1061Q2925 1061 2993 979Q3037 928 3026 880Q3018 841 2978 841Q2952 841 2920 856Q2889 872 2862 890Q2834 909 2786 924Q2738 938 2682 936Q2611 934 2589 881Q2568 833 2603 786Q2645 731 2734 732Q2706 715 2685 694Q2606 614 2606 500Q2606 386 2685 306Q2736 255 2804 236Q2873 218 2942 234Q2950 216 2961 201Q2989 163 3033 150Q3077 137 3125 148Q3173 160 3217 192L3263 226H3481V239Q3386 239 3406 338L3457 586Q3476 677 3529 709Q3574 735 3604 700Q3630 669 3630 605V338Q3630 280 3612 260Q3593 239 3556 239V226H3690Q3748 226 3768 208Q3789 189 3789 152H3802ZM3064 686Q3080 670 3079 642Q3078 613 3064 578Q3049 543 3020 503Q2992 463 2955 425Q2878 349 2802 316Q2726 284 2694 315Q2663 346 2696 424Q2729 501 2807 578Q2883 655 2958 686Q3033 717 3064 686ZM4352 363Q4352 420 4310 458Q4269 496 4214 506Q4158 516 4099 501Q4040 486 4007 445Q4035 519 4089 570Q4172 648 4241 676Q4310 705 4352 679L4362 688Q4278 772 4164 774Q4049 775 3966 692Q3883 609 3883 490Q3883 369 3957 288Q4031 207 4154 207Q4238 207 4295 250Q4352 292 4352 363ZM4106 227Q4086 227 4066 234Q4047 240 4028 254Q4010 267 3999 293Q3988 319 3989 353Q3989 397 4030 440Q4072 484 4125 484Q4154 484 4174 470Q4195 456 4207 426Q4219 396 4219 353Q4219 321 4210 296Q4202 272 4186 257Q4171 242 4150 234Q4130 227 4106 227Z";

/**
 * The portico (BRIEF-v2 section 4): the engraved front of a temple, its doors
 * shut, the title and a progress line under it. Once what the hero needs is
 * ready the doors part and the camera walks through the bay into the sky.
 * The controller and the CSS are inline in <head> (LoaderGate.tsx).
 */
export function Loader() {
  return (
    <>
      <dialog className="loader" aria-label="Opening the portfolio" autoFocus suppressHydrationWarning>
        <div className="portico-camera" aria-hidden="true">
          <div className="portico-bay">
            <div className="portico-doors">
              <Leaf side="left" />
              <Leaf side="right" />
            </div>
            <Portico />
            <div className="portico-title">
              <svg className="portico-word" viewBox="0 0 4381 1090" role="presentation">
                <path d={PROLOGUE} />
              </svg>
              <div className="portico-progress">
                <i />
              </div>
            </div>
          </div>
        </div>
        <button type="button" className="portico-skip">
          Skip intro <span aria-hidden="true">→</span>
        </button>
      </dialog>
      <PorticoHydrate />
    </>
  );
}
