"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { CopyHoursMenu } from "@/components/bookings/availability/copy-hours-menu";
import { NewBlockEditor } from "@/components/bookings/availability/new-block-editor";
import { Checkbox } from "@/components/bookings/bookings-ui";
import { WEEKDAYS, WEEKDAY_NAMES, type Weekday, type WeeklyHours, addBlock, copyHours, setDayEnabled } from "@/lib/bookings/availability";
import { type TimeRange, formatRange, suggestNewRange } from "@/lib/bookings/time";

interface WeeklyHoursCardProps {
  hours: WeeklyHours;
  onChange: (hours: WeeklyHours) => void;
}

/** Figma "Card / Weekly hours" (C5): one row per day, with the approval note below. */
export function WeeklyHoursCard({ hours, onChange }: WeeklyHoursCardProps) {
  return (
    <section aria-labelledby="weekly-hours-title" className="flex flex-col gap-[18px] rounded-[14px] border border-[#e2e0e6] p-5 sm:p-6">
      <header className="flex flex-col gap-1">
        <h2 id="weekly-hours-title" className="text-base font-semibold leading-normal text-[#18171d]">Weekly hours</h2>
        <p className="text-[13px] leading-[18px] text-[#5f5f69]">
          Set when you’re free. Fans and brands book from these hours — you approve every request. Brand calls follow your AI agent’s hours while it’s on.
        </p>
      </header>

      <ul className="flex flex-col divide-y divide-[#e2e0e6]">
        {WEEKDAYS.map((day) => (
          <DayRow key={day} day={day} hours={hours} onChange={onChange} />
        ))}
      </ul>

      <p className="flex items-start gap-2.5 rounded-[10px] bg-[#f5f6f9] px-3.5 py-3 text-xs leading-[18px] text-[#353241]">
        <Image src="/images/bookings/icon-shield.svg" alt="" width={14} height={14} className="mt-0.5 shrink-0" />
        Changes to your hours only apply to new bookings — calls already booked won’t change. Every request needs your approval, and unanswered requests expire after 48h or 2h before the call.
      </p>
    </section>
  );
}

interface DayRowProps {
  day: Weekday;
  hours: WeeklyHours;
  onChange: (hours: WeeklyHours) => void;
}

function DayRow({ day, hours, onChange }: DayRowProps) {
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const [newBlock, setNewBlock] = useState<TimeRange | null>(null);
  const { enabled, blocks } = hours[day];
  const name = WEEKDAY_NAMES[day].long;
  const suggestion = suggestNewRange(blocks);

  function startAdding() {
    if (suggestion) setNewBlock(suggestion);
  }

  /** Closes the editor and puts focus back on "+", which renders again once the editor is gone. */
  function stopAdding() {
    setNewBlock(null);
    requestAnimationFrame(() => addButtonRef.current?.focus());
  }

  function toggleDay(checked: boolean) {
    onChange(setDayEnabled(hours, day, checked));
    // A day turned on with no hours yet goes straight to picking some.
    if (checked && blocks.length === 0) startAdding();
    if (!checked) setNewBlock(null);
  }

  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
      <Checkbox checked={enabled} onChange={toggleDay} label={name} />
      <span className={`w-[100px] shrink-0 text-sm leading-normal ${enabled ? "font-semibold text-[#18171d]" : "font-medium text-[#8a8a96]"}`}>{name}</span>

      <div className="order-last flex basis-full flex-wrap items-center gap-2 sm:order-none sm:min-w-0 sm:flex-1 sm:basis-0">
        {enabled ? (
          <>
            {blocks.map((block) => (
              <span key={block.start} className="rounded-lg border border-[#d8d5cf] bg-white px-3 py-[7px] text-[13px] font-medium leading-normal text-[#18171d]">
                {formatRange(block)}
              </span>
            ))}
            {newBlock ? (
              <NewBlockEditor
                dayName={name}
                existing={blocks}
                initial={newBlock}
                onCancel={stopAdding}
                onConfirm={(block) => {
                  onChange(addBlock(hours, day, block));
                  stopAdding();
                }}
              />
            ) : (
              <button
                ref={addButtonRef}
                type="button"
                aria-label={`Add hours on ${name}`}
                disabled={!suggestion}
                onClick={startAdding}
                className="flex size-[30px] items-center justify-center rounded-lg border border-[#e2e0e6] text-base font-medium leading-normal text-[#353241] hover:enabled:bg-[#f5f6f9] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <span aria-hidden="true">+</span>
              </button>
            )}
          </>
        ) : (
          <span className="text-[13px] leading-normal text-[#8a8a96]">Unavailable</span>
        )}
      </div>

      <div className="ml-auto sm:ml-0">
        <CopyHoursMenu
          from={day}
          hours={hours}
          disabled={!enabled || blocks.length === 0}
          onCopy={(days) => onChange(copyHours(hours, day, days))}
        />
      </div>
    </li>
  );
}
