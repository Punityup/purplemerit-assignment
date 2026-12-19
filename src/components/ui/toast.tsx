"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

export interface ToastAction {
  label: string;
  onAction: () => void;
}

export interface ToastMessage {
  /** Tells two toasts with the same text apart, so a repeated message restarts the timer. */
  id: number;
  message: string;
  /** A button after the message, as "Undo" in Figma C32. */
  action?: ToastAction;
}

/** How long a toast stays up; one with an action stays longer so there is time to use it. */
const TOAST_MS = 4000;
const ACTION_TOAST_MS = 8000;

interface ToastProps {
  /** The toast to show; nothing shows while it is null. */
  toast: ToastMessage | null;
  onDismiss: () => void;
}

/**
 * Figma "Toast": green pill centred at the bottom of the screen. The live region always stays in the page so screen
 * readers announce each new message.
 */
export function Toast({ toast, onDismiss }: ToastProps) {
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-8 z-40 flex justify-center max-sm:bottom-24">
      {toast ? <ToastPill key={toast.id} toast={toast} onDismiss={onDismiss} /> : null}
    </div>
  );
}

function ToastPill({ toast, onDismiss }: { toast: ToastMessage; onDismiss: () => void }) {
  // Hovering or focusing the toast holds it, so its action does not vanish while someone reaches for it.
  const [held, setHeld] = useState(false);
  const { action } = toast;

  useEffect(() => {
    if (held) return;
    const timer = window.setTimeout(onDismiss, action ? ACTION_TOAST_MS : TOAST_MS);
    return () => window.clearTimeout(timer);
  }, [action, held, onDismiss]);

  // Figma C40b (saved) is #2e9260; C32 (declined, with Undo) is #1a9e58.
  return (
    <p
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
      className={`flex items-center gap-3 rounded-xl px-4 py-3 text-[13px] font-medium text-white shadow-[0_8px_12px_#00000040] ${action ? "pointer-events-auto bg-[#1a9e58]" : "bg-[#2e9260]"}`}
    >
      <Image src="/images/bookings/icon-check-toast.svg" alt="" width={16} height={16} className="shrink-0" />
      {toast.message}
      {action ? (
        <button
          type="button"
          onClick={() => {
            action.onAction();
            onDismiss();
          }}
          className="rounded font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          {action.label}
        </button>
      ) : null}
    </p>
  );
}
