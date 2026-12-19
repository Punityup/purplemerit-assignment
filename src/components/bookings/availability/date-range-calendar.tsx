"use client";

import Image from "next/image";
import { useState } from "react";
import type { UnavailablePeriod } from "@/lib/bookings/availability";
import {
  type DateRange,
  type IsoDate,
  formatDayLong,
  formatMonthYear,
  formatRangeShort,
  isInRange,
  monthGrid,
  normalizeRange,
  parts,
  rangesIntersect,
} from "@/lib/bookings/dates";

const WEEKDAY_HEADERS = [
  { short: "Mo", long: "Monday" },
  { short: "Tu", long: "Tuesday" },
  { short: "We", long: "Wednesday" },
  { short: "Th", long: "Thursday" },
  { short: "Fr", long: "Friday" },
  { short: "Sa", long: "Saturday" },
  { short: "Su", long: "Sunday" },
] as const;

interface DateRangeCalendarProps {
  today: IsoDate;
  value: DateRange | null;
  /** Days already off: they cannot be picked, and a new range cannot span them. */
  unavailable: readonly UnavailablePeriod[];
  onChange: (range: DateRange) => void;
}

/**
 * Figma "Calendar" (C27). The first click picks a single day; the second click extends it to a range. A range that
 * would run over days already off starts again from the clicked day instead.
 */
export function DateRangeCalendar({ today, value, unavailable, onChange }: DateRangeCalendarProps) {
  const todayParts = parts(today);
  const [view, setView] = useState(() => {
    const { year, monthIndex } = parts(value?.start ?? today);
    return { year, monthIndex };
  });
  const [pendingStart, setPendingStart] = useState<IsoDate | null>(null);

  const isCurrentMonth = view.year === todayParts.year && view.monthIndex === todayParts.monthIndex;
  const monthStart = `${view.year}-${String(view.monthIndex + 1).padStart(2, "0")}-01`;
  const monthEnd = `${view.year}-${String(view.monthIndex + 1).padStart(2, "0")}-31`;
  const periodsInView = unavailable.filter((period) => rangesIntersect(period, { start: monthStart, end: monthEnd }));

  function isOff(date: IsoDate): boolean {
    return unavailable.some((period) => isInRange(date, period));
  }

  function moveMonth(step: 1 | -1) {
    setView(({ year, monthIndex }) => {
      const next = monthIndex + step;
      return { year: year + Math.floor(next / 12), monthIndex: (next + 12) % 12 };
    });
  }

  function pick(date: IsoDate) {
    if (pendingStart) {
      const range = normalizeRange(pendingStart, date);
      if (!unavailable.some((period) => rangesIntersect(period, range))) {
        onChange(range);
        setPendingStart(null);
        return;
      }
    }
    onChange({ start: date, end: date });
    setPendingStart(date);
  }

  return (
    <div className="flex flex-col gap-1.5 rounded-xl border border-[#e6e3de] p-4">
      <div className="flex items-center">
        <button
          type="button"
          aria-label="Previous month"
          disabled={isCurrentMonth}
          onClick={() => moveMonth(-1)}
          className="flex size-7 items-center justify-center rounded-md hover:enabled:bg-[#f5f6f9] disabled:cursor-not-allowed disabled:opacity-30"
        >
          <Image src="/images/bookings/icon-caret-left.svg" alt="" width={14} height={14} />
        </button>
        <h3 aria-live="polite" className="flex-1 text-center text-sm font-semibold leading-normal text-[#18171d]">
          {formatMonthYear(view.year, view.monthIndex)}
        </h3>
        <button
          type="button"
          aria-label="Next month"
          onClick={() => moveMonth(1)}
          className="flex size-7 items-center justify-center rounded-md hover:bg-[#f5f6f9]"
        >
          <Image src="/images/bookings/icon-caret-right.svg" alt="" width={14} height={14} />
        </button>
      </div>

      <table className="w-full table-fixed border-separate border-spacing-x-0 border-spacing-y-1.5">
        <thead>
          <tr>
            {WEEKDAY_HEADERS.map((weekday) => (
              <th key={weekday.short} scope="col" abbr={weekday.long} className="h-6 text-[11px] font-medium leading-normal text-[#8a8a96]">
                {weekday.short}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {monthGrid(view.year, view.monthIndex).map((week, weekIndex) => (
            <tr key={weekIndex}>
              {week.map((date, dayIndex) => (
                <td key={date ?? `empty-${dayIndex}`} className="p-0">
                  {date ? <DayCell date={date} past={date < today} off={isOff(date)} selection={value} onPick={pick} /> : null}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {periodsInView.map((period) => (
        <p key={period.id} className="text-[11px] leading-normal text-[#8a8a96]">
          {formatRangeShort(period)} is already unavailable{period.note ? ` (${period.note})` : ""}
        </p>
      ))}
    </div>
  );
}

interface DayCellProps {
  date: IsoDate;
  past: boolean;
  off: boolean;
  selection: DateRange | null;
  onPick: (date: IsoDate) => void;
}

function DayCell({ date, past, off, selection, onPick }: DayCellProps) {
  const isStart = selection?.start === date;
  const isEnd = selection?.end === date;
  const inRange = selection ? isInRange(date, selection) : false;

  let tone = "rounded-lg text-[#18171d] hover:bg-[#f5f6f9]";
  if (past) tone = "text-[#bebdc4]";
  else if (off) tone = "text-[#8a8a96]";
  else if (isStart || isEnd) tone = `bg-[#18171d] font-semibold text-white ${isStart ? "rounded-l-lg" : ""} ${isEnd ? "rounded-r-lg" : ""}`;
  else if (inRange) tone = "bg-[#e2e0e6] font-semibold text-[#18171d]";

  return (
    <button
      type="button"
      aria-label={`${formatDayLong(date)}${off ? ", already unavailable" : ""}`}
      aria-pressed={inRange}
      disabled={past || off}
      onClick={() => onPick(date)}
      className={`flex h-9 w-full items-center justify-center text-[13px] leading-normal disabled:cursor-not-allowed ${tone}`}
    >
      {parts(date).day}
    </button>
  );
}
