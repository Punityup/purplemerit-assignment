/**
 * Calendar days as "YYYY-MM-DD" strings. All maths runs in UTC so a day never shifts with the viewer's time zone.
 */

export type IsoDate = string;

export interface DateRange {
  start: IsoDate;
  end: IsoDate;
}

const DAY_MS = 24 * 60 * 60 * 1000;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;
const LONG_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] as const;
const WEEKDAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

function toDate(value: IsoDate): Date {
  return new Date(`${value}T00:00:00Z`);
}

function toIso(date: Date): IsoDate {
  return date.toISOString().slice(0, 10);
}

export function isoDate(year: number, monthIndex: number, day: number): IsoDate {
  return toIso(new Date(Date.UTC(year, monthIndex, day)));
}


export function daysBetween(start: IsoDate, end: IsoDate): number {
  return Math.round((toDate(end).getTime() - toDate(start).getTime()) / DAY_MS);
}

export function parts(value: IsoDate): { year: number; monthIndex: number; day: number; weekday: number } {
  const date = toDate(value);
  return { year: date.getUTCFullYear(), monthIndex: date.getUTCMonth(), day: date.getUTCDate(), weekday: date.getUTCDay() };
}

/** Orders two picked days so the earlier one comes first. */
export function normalizeRange(a: IsoDate, b: IsoDate): DateRange {
  return a <= b ? { start: a, end: b } : { start: b, end: a };
}

export function isInRange(value: IsoDate, range: DateRange): boolean {
  return value >= range.start && value <= range.end;
}

export function rangesIntersect(a: DateRange, b: DateRange): boolean {
  return a.start <= b.end && b.start <= a.end;
}

export function rangeLength(range: DateRange): number {
  return daysBetween(range.start, range.end) + 1;
}

/** "October 2026" */
export function formatMonthYear(year: number, monthIndex: number): string {
  return `${LONG_MONTHS[monthIndex]} ${year}`;
}

/** "Tue" */
export function formatWeekday(value: IsoDate): string {
  return WEEKDAYS_SHORT[parts(value).weekday];
}

/** "Tue, Oct 20" */
export function formatDayLong(value: IsoDate): string {
  const { monthIndex, day, weekday } = parts(value);
  return `${WEEKDAYS_SHORT[weekday]}, ${MONTHS[monthIndex]} ${day}`;
}

/** "Oct 15–18", "Oct 30–Nov 2" or "Oct 15" */
export function formatRangeShort({ start, end }: DateRange): string {
  const from = parts(start);
  const to = parts(end);
  if (start === end) return `${MONTHS[from.monthIndex]} ${from.day}`;
  if (from.monthIndex === to.monthIndex && from.year === to.year) return `${MONTHS[from.monthIndex]} ${from.day}–${to.day}`;
  return `${MONTHS[from.monthIndex]} ${from.day}–${MONTHS[to.monthIndex]} ${to.day}`;
}

/** The stacked date badge on an unavailable period: { month: "OCT", days: "15–18" }. */
export function formatRangeBadge({ start, end }: DateRange): { month: string; days: string } {
  const from = parts(start);
  const to = parts(end);
  const sameMonth = from.monthIndex === to.monthIndex && from.year === to.year;
  return {
    month: (sameMonth ? MONTHS[from.monthIndex] : `${MONTHS[from.monthIndex]}–${MONTHS[to.monthIndex]}`).toUpperCase(),
    days: start === end ? String(from.day) : `${from.day}–${to.day}`,
  };
}

/** Weeks of a month for a Monday-first calendar; `null` pads the first and last week. */
export function monthGrid(year: number, monthIndex: number): Array<Array<IsoDate | null>> {
  const first = isoDate(year, monthIndex, 1);
  const leading = (parts(first).weekday + 6) % 7;
  const length = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const cells: Array<IsoDate | null> = [
    ...Array.from({ length: leading }, () => null),
    ...Array.from({ length }, (_, index) => isoDate(year, monthIndex, index + 1)),
  ];
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, week) => cells.slice(week * 7, week * 7 + 7));
}
