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

export function Loader() {
  return (
    <>
      <dialog className="loader" aria-label="Opening the portfolio" autoFocus suppressHydrationWarning>
        <div className="portico-camera" aria-hidden="true">
          <div className="portico-bay">
            <div className="portico-print">
              <i className="portico-leaf portico-leaf-left" />
              <i className="portico-leaf portico-leaf-right" />
            </div>
            <Portico />
            <div className="portico-title">
              <span lang="el">ΠΡΟΛΟΓΟΣ</span>
              <p>Prologue</p>
              <div className="portico-progress" />
            </div>
          </div>
        </div>
        <div className="portico-mast" aria-hidden="true">
          <span><b>✦</b> Chanitha Abeygunawardena</span>
          <span>Portfolio</span>
        </div>
        <div className="portico-foot">
          <div className="portico-credit">
            <cite>River Landscape with Daedalus and Icarus</cite>
            <span>Simon Novellanus · c. 1595</span>
          </div>
          <button type="button" className="portico-skip">Skip intro <span aria-hidden="true">→</span></button>
        </div>
      </dialog>
      <PorticoHydrate />
    </>
  );
}
