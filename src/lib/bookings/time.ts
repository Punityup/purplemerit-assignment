/** Times of day, stored as minutes after midnight, and the ranges built from them. */

export type Minutes = number;

export interface TimeRange {
  start: Minutes;
  end: Minutes;
}

/** Times can be picked in 30-minute steps. */
export const SLOT_MINUTES = 30;
const LAST_SLOT: Minutes = 24 * 60 - SLOT_MINUTES;

/** Every selectable time of day: 12:00 AM to 11:30 PM. */
export const TIME_SLOTS: readonly Minutes[] = Array.from({ length: LAST_SLOT / SLOT_MINUTES + 1 }, (_, index) => index * SLOT_MINUTES);

export function toMinutes(hours: number, minutes = 0): Minutes {
  return hours * 60 + minutes;
}

function clock(value: Minutes): { time: string; meridiem: "AM" | "PM" } {
  const hours24 = Math.floor(value / 60) % 24;
  const minutes = value % 60;
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return { time: `${hours12}:${String(minutes).padStart(2, "0")}`, meridiem: hours24 < 12 ? "AM" : "PM" };
}

/** "7:00 PM" */
export function formatTime(value: Minutes): string {
  const { time, meridiem } = clock(value);
  return `${time} ${meridiem}`;
}

/** "10:00 AM – 1:00 PM", or "3:00 – 6:00 PM" when both ends share AM/PM, as in the design. */
export function formatRange({ start, end }: TimeRange): string {
  const from = clock(start);
  const to = clock(end);
  return from.meridiem === to.meridiem ? `${from.time} – ${to.time} ${to.meridiem}` : `${formatTime(start)} – ${formatTime(end)}`;
}

/** True when two ranges overlap or meet end to start; a new block may not even touch an existing one. */
function rangesTouch(a: TimeRange, b: TimeRange): boolean {
  return a.start <= b.end && b.start <= a.end;
}

/**
 * True when `value` is already part of the day's hours, ends included: next to a 3:00 – 6:00 PM block, 6:00 PM shows
 * as "In use" (Figma C25).
 */
export function isTimeTaken(value: Minutes, ranges: readonly TimeRange[]): boolean {
  return ranges.some((range) => value >= range.start && value <= range.end);
}

/** True when a new block from `start` to `end` would not touch any existing range. */
export function isRangeFree(range: TimeRange, ranges: readonly TimeRange[]): boolean {
  return range.end > range.start && !ranges.some((existing) => rangesTouch(existing, range));
}

export function sortRanges(ranges: readonly TimeRange[]): TimeRange[] {
  return [...ranges].sort((a, b) => a.start - b.start);
}

export function sameRanges(a: readonly TimeRange[], b: readonly TimeRange[]): boolean {
  if (a.length !== b.length) return false;
  const left = sortRanges(a);
  const right = sortRanges(b);
  return left.every((range, index) => range.start === right[index].start && range.end === right[index].end);
}

/**
 * An end time for a new block starting at `start`: `end` itself when that block is free, else the longest of two
 * hours, one hour or half an hour that fits. Null when nothing fits.
 */
export function fitEnd(start: Minutes, end: Minutes, existing: readonly TimeRange[]): Minutes | null {
  const candidates = [end, start + 120, start + 60, start + SLOT_MINUTES];
  return candidates.find((candidate) => candidate <= LAST_SLOT && isRangeFree({ start, end: candidate }, existing)) ?? null;
}

/**
 * A sensible new block for a day: it starts an hour after the day's last block (Figma: 6:00 PM → 7:00 PM) and lasts
 * two hours, or the closest free slot that still fits.
 */
export function suggestNewRange(existing: readonly TimeRange[]): TimeRange | null {
  const lastEnd = existing.reduce((latest, range) => Math.max(latest, range.end), toMinutes(9));
  const candidates = [lastEnd + 60, lastEnd, ...TIME_SLOTS];
  for (const start of candidates) {
    for (const length of [120, 60, SLOT_MINUTES]) {
      const range = { start, end: start + length };
      if (range.end <= LAST_SLOT && isRangeFree(range, existing)) return range;
    }
  }
  return null;
}
