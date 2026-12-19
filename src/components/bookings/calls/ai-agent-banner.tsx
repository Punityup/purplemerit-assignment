import Image from "next/image";
import { CaretLabel } from "@/components/bookings/calls/calls-ui";

/** Figma "AI Banner". The AI agent's brand conversations are not part of this assignment, so "View all" has nowhere to go yet. */
export function AiAgentBanner() {
  return (
    <aside aria-label="AI agent" className="flex items-center gap-3 rounded-xl border border-[#e2e0e6] px-4 py-3">
      <Image src="/images/calls/icon-sparkle.svg" alt="" width={16} height={16} className="shrink-0" />
      <p className="min-w-0 flex-1 text-[13px] font-medium leading-normal text-[#18171d]">Your AI agent spoke with 2 brands — Zomato and Lenskart</p>
      <button
        type="button"
        aria-disabled="true"
        aria-label="View all AI agent conversations"
        className="flex shrink-0 items-center gap-1 rounded text-[13px] font-semibold leading-normal text-[#18171d]"
      >
        <CaretLabel tone="dark">View all</CaretLabel>
      </button>
    </aside>
  );
}
