"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { type TimeOption, TimeSelect } from "@/components/bookings/availability/time-select";
import { SLOT_MINUTES, TIME_SLOTS, type TimeRange, fitEnd, isRangeFree, isTimeTaken } from "@/lib/bookings/time";

interface NewBlockEditorProps {
  dayName: string;
  /** The day's current blocks; the new one may not touch them. */
  existing: readonly TimeRange[];
  initial: TimeRange;
  onConfirm: (block: TimeRange) => void;
  onCancel: () => void;
}

/** Figma "New block (editing)" (C25): start and end pickers with ✓ to add the hours and ✕ to drop them. */
export function NewBlockEditor({ dayName, existing, initial, onConfirm, onCancel }: NewBlockEditorProps) {
  const groupRef = useRef<HTMLDivElement>(null);
  const [start, setStart] = useState(initial.start);
  const [end, setEnd] = useState(initial.end);

  useEffect(() => {
    groupRef.current?.querySelector("button")?.focus();
  }, []);

  // A start is in use when it sits inside the day's hours or leaves no room before the next block.
  const startOptions = useMemo<TimeOption[]>(
    () => TIME_SLOTS.slice(0, -1).map((value) => ({ value, inUse: isTimeTaken(value, existing) || isTimeTaken(value + SLOT_MINUTES, existing) })),
    [existing],
  );
  const endOptions = useMemo<TimeOption[]>(
    () => TIME_SLOTS.filter((value) => value > start).map((value) => ({ value, inUse: !isRangeFree({ start, end: value }, existing) })),
    [existing, start],
  );
  const isValid = isRangeFree({ start, end }, existing);

  function changeStart(value: number) {
    setStart(value);
    const nextEnd = fitEnd(value, end, existing);
    if (nextEnd !== null) setEnd(nextEnd);
  }

  return (
    <div
      ref={groupRef}
      role="group"
      aria-label={`New hours for ${dayName}`}
      // Escape cancels; an open time list handles its own Escape first.
      onKeyDown={(event) => {
        if (event.key === "Escape") onCancel();
      }}
      className="flex items-center gap-1.5 rounded-[10px] bg-[#f3f2f0] px-1.5 py-1"
    >
      <TimeSelect label="Start time" value={start} options={startOptions} onChange={changeStart} />
      <span aria-hidden="true" className="text-[13px] text-[#5f5f69]">–</span>
      <TimeSelect label="End time" value={end} options={endOptions} onChange={setEnd} />
      <button
        type="button"
        aria-label="Add these hours"
        disabled={!isValid}
        onClick={() => onConfirm({ start, end })}
        className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#18171d] hover:enabled:bg-[#353241] disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Image src="/images/bookings/icon-check-14-white.svg" alt="" width={14} height={14} />
      </button>
      <button
        type="button"
        aria-label="Cancel"
        onClick={onCancel}
        className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-[#e6e3de] text-[11px] font-medium text-[#5f5f69] hover:bg-white"
      >
        <span aria-hidden="true">✕</span>
      </button>
    </div>
  );
}
