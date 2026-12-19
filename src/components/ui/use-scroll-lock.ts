"use client";

import { useEffect } from "react";

/** How many open overlays want the page held still; the page unlocks when the last one closes. */
let locks = 0;
let saved = { overflow: "", paddingRight: "" };

/**
 * Stops the page behind an overlay (drawer, dialog, side panel) from scrolling while `active` is true. A native
 * modal <dialog> makes the page inert but still lets it scroll. Padding takes the place of the scrollbar it hides,
 * so the page does not shift sideways.
 */
export function useScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const { body, documentElement } = document;

    if (locks === 0) {
      saved = { overflow: body.style.overflow, paddingRight: body.style.paddingRight };
      const scrollbar = window.innerWidth - documentElement.clientWidth;
      body.style.overflow = "hidden";
      if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;
    }
    locks += 1;

    return () => {
      locks -= 1;
      if (locks === 0) {
        body.style.overflow = saved.overflow;
        body.style.paddingRight = saved.paddingRight;
      }
    };
  }, [active]);
}
