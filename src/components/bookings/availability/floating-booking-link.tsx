"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { DEMO_CREATOR } from "@/lib/bookings/demo-data";

/** How long the screen-reader "copied" status stays before it clears. */
const COPIED_MS = 2000;

/** Figma "Floating booking link" (C5): the creator's public booking page, pinned to the bottom right. */
export function FloatingBookingLink() {
  const [status, setStatus] = useState("");
  const timer = useRef<number | undefined>(undefined);
  const url = DEMO_CREATOR.bookingUrl;

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(`https://${url}`);
      setStatus("Booking link copied");
    } catch {
      setStatus("Couldn’t copy the booking link");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus(""), COPIED_MS);
  }

  return (
    <aside
      aria-label="Your booking page"
      className="fixed bottom-4 right-4 z-30 flex items-center gap-2.5 rounded-full border border-[#e2e0e6] bg-white py-2 pl-4 pr-2 leading-normal shadow-[0_8px_12px_#00000024] sm:bottom-6 sm:right-8"
    >
      <Image src="/images/bookings/icon-globe-16.svg" alt="" width={16} height={16} className="shrink-0" />
      <span className="flex flex-col whitespace-nowrap">
        <span className="text-[11px] font-medium text-[#5f5f69]">Your booking page</span>
        <span className="text-[13px] font-semibold text-[#18171d]">{url}</span>
      </span>
      <button
        type="button"
        onClick={copyLink}
        className="rounded-full border border-[#e2e0e6] bg-white px-3.5 py-2 text-[13px] font-semibold text-[#18171d] hover:bg-[#f5f6f9]"
      >
        Copy
      </button>
      {/* The booking page is not part of this assignment, so Open has nowhere to go yet. */}
      <button
        type="button"
        aria-disabled="true"
        className="flex items-center gap-2 rounded-full bg-[#18171d] px-3.5 py-2 text-[13px] font-semibold text-white"
      >
        <Image src="/images/bookings/icon-arrow-up-right-white.svg" alt="" width={14} height={14} />
        Open
      </button>
      <span role="status" className="sr-only">{status}</span>
    </aside>
  );
}
