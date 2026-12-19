"use client";

import Image from "next/image";
import { useId, useState } from "react";
import { DateRangeCalendar } from "@/components/bookings/availability/date-range-calendar";
import { Button } from "@/components/bookings/bookings-ui";
import { useCalls } from "@/components/bookings/calls/calls-provider";
import { Modal } from "@/components/ui/modal";
import type { UnavailablePeriod } from "@/lib/bookings/availability";
import { sortCalls } from "@/lib/bookings/calls";
import { type DateRange, formatDayLong, isInRange, rangeLength } from "@/lib/bookings/dates";
import { DEMO_BRAND_CALLS, DEMO_TODAY } from "@/lib/bookings/demo-data";
import { pluralize } from "@/lib/bookings/text";
import { formatTime } from "@/lib/bookings/time";

interface AddUnavailableDaysModalProps {
  existing: readonly UnavailablePeriod[];
  onClose: () => void;
  onAdd: (period: UnavailablePeriod) => void;
}

/** Figma "Modal / Add unavailable days" (C27). */
export function AddUnavailableDaysModal({ existing, onClose, onAdd }: AddUnavailableDaysModalProps) {
  const titleId = useId();
  const descriptionId = useId();
  const noteId = useId();
  const [range, setRange] = useState<DateRange | null>(null);
  const [note, setNote] = useState("");
  // The fan calls as they stand now (accepted, or all cancelled) plus the booked brand calls.
  const { upcoming } = useCalls();
  const affectedCalls = range ? sortCalls([...upcoming, ...DEMO_BRAND_CALLS]).filter((call) => isInRange(call.date, range)) : [];

  function summary(selected: DateRange): string {
    const days = selected.start === selected.end ? formatDayLong(selected.start) : `${formatDayLong(selected.start)} – ${formatDayLong(selected.end)}`;
    return `${days} · ${pluralize(rangeLength(selected), "day")} unavailable`;
  }

  return (
    <Modal titleId={titleId} descriptionId={descriptionId} onClose={onClose} className="w-[560px]">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (range) onAdd({ id: `${range.start}_${range.end}`, ...range, note: note.trim() });
        }}
        className="flex max-h-[calc(100dvh-32px)] flex-col gap-[18px] overflow-y-auto rounded-[18px] bg-white p-5 leading-normal shadow-[0_8px_12px_#00000033] sm:p-7"
      >
        <header className="flex items-start gap-3">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h2 id={titleId} className="text-xl font-semibold text-[#18171d]">Add unavailable days</h2>
            <p id={descriptionId} className="text-[13px] text-[#5f5f69]">Pick the days you’re not available. No one can book you on these days.</p>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="flex size-7 shrink-0 items-center justify-center rounded-md text-[15px] text-[#5f5f69] hover:bg-[#f5f6f9]"
          >
            <span aria-hidden="true">✕</span>
          </button>
        </header>

        <DateRangeCalendar today={DEMO_TODAY} value={range} unavailable={existing} onChange={setRange} />

        <div aria-live="polite">
          {range ? (
            <p className="flex items-center gap-2 rounded-[10px] bg-[#f3f2f0] px-3 py-2.5 text-[13px] font-semibold text-[#18171d]">
              <Image src="/images/bookings/icon-calendar-summary.svg" alt="" width={14} height={14} className="shrink-0" />
              {summary(range)}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={noteId} className="text-xs font-semibold text-[#353241]">Note for yourself (optional)</label>
          <input
            id={noteId}
            type="text"
            value={note}
            maxLength={40}
            onChange={(event) => setNote(event.target.value)}
            className="rounded-[10px] border border-[#e6e3de] px-3 py-2.5 text-sm text-[#18171d] outline-none focus:border-[#18171d]"
          />
        </div>

        {affectedCalls.length > 0 ? (
          <section aria-label="Booked calls on these days" className="flex flex-col gap-2.5 rounded-xl bg-[#fff4e5] px-4 py-3.5">
            <p className="flex items-center gap-2 text-[13px] font-semibold text-[#b06810]">
              <Image src="/images/bookings/icon-warning-amber.svg" alt="" width={14} height={14} className="shrink-0" />
              {pluralize(affectedCalls.length, "booked call")} {affectedCalls.length === 1 ? "falls" : "fall"} on these days
            </p>
            <ul className="flex flex-col gap-2.5">
              {affectedCalls.map((call) => (
                <li key={call.id} className="flex flex-wrap items-center gap-x-2">
                  <span className="text-[13px] font-semibold text-[#18171d]">{call.name}</span>
                  <span className="text-xs text-[#5f5f69]">
                    {formatDayLong(call.date)} · {formatTime(call.start)} · {call.kind}
                  </span>
                </li>
              ))}
            </ul>
            <p className="text-[13px] leading-[19px] text-[#b06810]">
              These calls stay booked. If you can’t make one, cancel it from Upcoming — they’ll get your booking link to pick another time.
            </p>
          </section>
        ) : null}

        <footer className="flex justify-end gap-2.5">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={!range}>Add unavailable days</Button>
        </footer>
      </form>
    </Modal>
  );
}
