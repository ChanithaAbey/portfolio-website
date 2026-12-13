"use client";

import { useLayoutEffect } from "react";

/**
 * React hydration resets dialog.open after the head script called showModal.
 * Put the modal back if the entrance is still running so focus and Esc keep working.
 */
export function PorticoHydrate() {
  useLayoutEffect(() => {
    const root = document.documentElement;
    // Only while the doors are shut: once they part the plate has left the top layer on purpose.
    if (root.dataset.loading !== "in") return;
    const plate = document.querySelector<HTMLDialogElement>("dialog.loader");
    if (!plate) return;
    if (!plate.open) {
      try {
        plate.showModal();
      } catch {
        /* already closing */
      }
    }
  }, []);
  return null;
}
