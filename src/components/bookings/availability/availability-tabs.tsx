"use client";

import Image from "next/image";
import type { KeyboardEvent } from "react";

/** Arrow keys, Home and End move focus between tabs; only the current tab is in the Tab order. */
function handleTabListKeyDown(event: KeyboardEvent<HTMLDivElement>) {
  if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
  const tabs = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]'));
  const current = tabs.indexOf(document.activeElement as HTMLElement);
  const last = tabs.length - 1;
  const next =
    event.key === "Home" ? 0 : event.key === "End" ? last : event.key === "ArrowRight" ? (current + 1) % tabs.length : (current - 1 + tabs.length) % tabs.length;
  event.preventDefault();
  tabs[next]?.focus();
}

export const AVAILABILITY_PANEL_ID = "availability-panel";
export const AVAILABILITY_TAB_ID = "availability-tab";

interface AvailabilityTabsProps {
  /** Pricing has no screen in the design; the tab only matters when there are unsaved changes (Figma C42). */
  onPricing: () => void;
}

/** Figma "Tabs" (C41, C42): Availability is the current tab. */
export function AvailabilityTabs({ onPricing }: AvailabilityTabsProps) {
  return (
    <div role="tablist" aria-label="Bookings settings" onKeyDown={handleTabListKeyDown} className="flex gap-1 self-start rounded-xl border border-[#e2e0e6] bg-white p-1">
      <button
        id={AVAILABILITY_TAB_ID}
        type="button"
        role="tab"
        aria-selected="true"
        aria-controls={AVAILABILITY_PANEL_ID}
        className="flex items-center gap-2 rounded-[9px] bg-[#18171d] px-[18px] py-[9px] text-sm font-semibold leading-normal text-white"
      >
        <Image src="/images/bookings/icon-calendar-tab.svg" alt="" width={15} height={15} />
        Availability
      </button>
      <button
        type="button"
        role="tab"
        aria-selected="false"
        tabIndex={-1}
        onClick={onPricing}
        className="flex items-center gap-2 rounded-[9px] px-[18px] py-[9px] text-sm font-medium leading-normal text-[#5f5f69] hover:bg-[#f5f6f9]"
      >
        <Image src="/images/bookings/icon-currency-tab.svg" alt="" width={15} height={15} />
        Pricing
      </button>
    </div>
  );
}
