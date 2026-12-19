"use client";

import { useId } from "react";
import { Button } from "@/components/bookings/bookings-ui";
import { Modal } from "@/components/ui/modal";
import type { ChangedArea } from "@/lib/bookings/availability";
import { joinWithAnd } from "@/lib/bookings/text";

/** "leave": a link away from the page (Figma C41). "tab": switching to Pricing (Figma C42). */
export type UnsavedReason = "leave" | "tab";

const COPY: Record<UnsavedReason, { consequence: string; save: string; stay: string }> = {
  leave: { consequence: "If you leave now, these changes won’t be saved.", save: "Save and leave", stay: "Keep editing" },
  tab: { consequence: "Save them before you switch to Pricing, or they’ll be lost.", save: "Save availability", stay: "Stay on Availability" },
};

interface UnsavedChangesModalProps {
  reason: UnsavedReason;
  /** What was changed; the message names it, as the Figma annotation asks. */
  changes: readonly ChangedArea[];
  onDiscard: () => void;
  onSave: () => void;
  onStay: () => void;
}

/** Figma "Modal / Unsaved changes" (C41) and "Modal / Unsaved tab" (C42). Escape and the scrim keep editing. */
export function UnsavedChangesModal({ reason, changes, onDiscard, onSave, onStay }: UnsavedChangesModalProps) {
  const titleId = useId();
  const descriptionId = useId();
  const copy = COPY[reason];

  return (
    <Modal titleId={titleId} descriptionId={descriptionId} role="alertdialog" onClose={onStay} className="w-[440px]">
      <div className="flex flex-col gap-3.5 rounded-[18px] bg-white p-6 leading-normal shadow-[0_8px_12px_#00000033]">
        <h2 id={titleId} className="text-lg font-semibold text-[#18171d]">Save changes to availability?</h2>
        <p id={descriptionId} className="text-sm leading-[21px] text-[#5f5f69]">
          You changed your {joinWithAnd(changes)}. {copy.consequence}
        </p>
        <div className="flex gap-2.5">
          <Button variant="secondary" className="min-w-0 flex-1" onClick={onDiscard}>Discard</Button>
          <Button className="min-w-0 flex-1" data-autofocus onClick={onSave}>{copy.save}</Button>
        </div>
        <button type="button" onClick={onStay} className="self-center text-[13px] font-semibold text-[#353241] hover:text-[#18171d] hover:underline">
          {copy.stay}
        </button>
      </div>
    </Modal>
  );
}
