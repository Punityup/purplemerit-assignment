"use client";

import { useEffect } from "react";
import type { RefObject } from "react";

/** "escape" should hand focus back to the control that opened the popup; "outside" leaves it where the user clicked. */
export type DismissReason = "escape" | "outside";

/**
 * Closes a popup (listbox or popover) when the pointer goes down outside `containerRef` or Escape is pressed. Keep the
 * control that opens the popup inside `containerRef`, so clicking it toggles instead of closing and reopening.
 * Escape is marked handled, so an enclosing dialog or inline editor stays open.
 */
export function useDismiss(containerRef: RefObject<HTMLElement | null>, active: boolean, onDismiss: (reason: DismissReason) => void) {
  useEffect(() => {
    if (!active) return;

    function handlePointerDown(event: PointerEvent) {
      if (event.target instanceof Node && !containerRef.current?.contains(event.target)) onDismiss("outside");
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      onDismiss("escape");
    }

    document.addEventListener("pointerdown", handlePointerDown);
    // Capture phase, so the popup closes before anything underneath reacts to the same Escape.
    document.addEventListener("keydown", handleKeyDown, true);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [active, containerRef, onDismiss]);
}
