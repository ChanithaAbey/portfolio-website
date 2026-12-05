"use client";

import { PrintIcon } from "./icons";

export function PrintButton() {
  return (
    <button type="button" className="btn btn-ghost" onClick={() => window.print()}>
      <PrintIcon />
      Print / Save as PDF
    </button>
  );
}
