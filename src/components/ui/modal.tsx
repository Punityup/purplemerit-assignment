"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { useScrollLock } from "@/components/ui/use-scroll-lock";

interface ModalProps {
  /** Id of the element that names the dialog, usually its heading. */
  titleId: string;
  descriptionId?: string;
  role?: "dialog" | "alertdialog";
  /** A centred card, or a full-height panel on the right edge (Figma C23). */
  placement?: keyof typeof PLACEMENTS;
  onClose: () => void;
  className?: string;
  children: ReactNode;
}

/**
 * A centred dialog taller than the screen scrolls inside itself, since the page behind is held still. The side panel
 * fills the screen height and scrolls its own body instead.
 */
const PLACEMENTS = {
  center: "m-auto max-h-[calc(100dvh-32px)] max-w-[calc(100vw-32px)] overflow-y-auto overscroll-contain",
  side: "my-0 ml-auto mr-0 h-dvh max-h-none max-w-full overflow-visible",
} as const;

/**
 * Modal on the native <dialog>: the browser keeps focus inside it, makes the page behind inert and closes it on
 * Escape, and the page behind does not scroll. Mount it to open it and unmount it to close it; focus then returns to
 * the control that opened it, if that control is still on the page. Focus starts on the element marked
 * `data-autofocus`, else on the first control. Clicking the scrim closes it, as Escape does.
 */
export function Modal({ titleId, descriptionId, role = "dialog", placement = "center", onClose, className = "", children }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  useScrollLock(true);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialog.showModal();
    dialog.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    return () => {
      dialog.close();
      // React has already taken the dialog out of the page by now, so the browser cannot restore focus itself.
      if (opener?.isConnected) opener.focus();
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      role={role === "alertdialog" ? "alertdialog" : undefined}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      // Escape: keep the dialog mounted state in React's hands instead of letting the browser close it.
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      // The dialog element itself receives clicks on its ::backdrop and on its own scrollbar. Only a click outside
      // its box is on the backdrop, so dragging the scrollbar does not close it.
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const box = event.currentTarget.getBoundingClientRect();
        const outside = event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom;
        if (outside) onClose();
      }}
      className={`${PLACEMENTS[placement]} border-0 bg-transparent p-0 text-[#18171d] backdrop:bg-[#18171d73] ${className}`.trim()}
    >
      {children}
    </dialog>
  );
}
