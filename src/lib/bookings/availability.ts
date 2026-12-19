/** The creator's booking availability: weekly hours, days off and booking rules. */

import type { DateRange } from "@/lib/bookings/dates";
import { type TimeRange, sameRanges, sortRanges } from "@/lib/bookings/time";

export const WEEKDAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"] as const;
export type Weekday = (typeof WEEKDAYS)[number];

export const WEEKDAY_NAMES: Record<Weekday, { long: string; short: string }> = {
  monday: { long: "Monday", short: "Mon" },
  tuesday: { long: "Tuesday", short: "Tue" },
  wednesday: { long: "Wednesday", short: "Wed" },
  thursday: { long: "Thursday", short: "Thu" },
  friday: { long: "Friday", short: "Fri" },
  saturday: { long: "Saturday", short: "Sat" },
  sunday: { long: "Sunday", short: "Sun" },
};

export interface DaySchedule {
  enabled: boolean;
  blocks: TimeRange[];
}

export type WeeklyHours = Record<Weekday, DaySchedule>;

export interface UnavailablePeriod extends DateRange {
  id: string;
  /** The creator's own label, e.g. "Travelling". */
  note: string;
}

export interface BookingRules {
  breakMinutes: number;
  noticeHours: number;
  advanceDays: number;
}

export interface AvailabilitySettings {
  timezone: string;
  weeklyHours: WeeklyHours;
  unavailable: UnavailablePeriod[];
  rules: BookingRules;
}

export interface SelectOption<T> {
  value: T;
  label: string;
}

export const TIMEZONE_OPTIONS: readonly SelectOption<string>[] = [
  { value: "Asia/Kolkata", label: "Asia/Kolkata (IST)" },
  { value: "Asia/Dubai", label: "Asia/Dubai (GST)" },
  { value: "Asia/Singapore", label: "Asia/Singapore (SGT)" },
  { value: "Europe/London", label: "Europe/London (GMT)" },
  { value: "America/New_York", label: "America/New_York (ET)" },
];

/** The recommended rules: the defaults shown in Figma, restored by "Reset to recommended". */
export const RECOMMENDED_RULES: BookingRules = { breakMinutes: 15, noticeHours: 24, advanceDays: 30 };

export const BREAK_OPTIONS: readonly SelectOption<number>[] = [
  { value: 0, label: "No break" },
  { value: 5, label: "5 min" },
  { value: 10, label: "10 min" },
  { value: 15, label: "15 min" },
  { value: 30, label: "30 min" },
];

export const NOTICE_OPTIONS: readonly SelectOption<number>[] = [
  { value: 2, label: "2 hours" },
  { value: 12, label: "12 hours" },
  { value: 24, label: "24 hours" },
  { value: 48, label: "48 hours" },
];

export const ADVANCE_OPTIONS: readonly SelectOption<number>[] = [
  { value: 7, label: "7 days ahead" },
  { value: 14, label: "14 days ahead" },
  { value: 30, label: "30 days ahead" },
  { value: 60, label: "60 days ahead" },
];

function sameRules(a: BookingRules, b: BookingRules): boolean {
  return a.breakMinutes === b.breakMinutes && a.noticeHours === b.noticeHours && a.advanceDays === b.advanceDays;
}

function sameDay(a: DaySchedule, b: DaySchedule): boolean {
  return a.enabled === b.enabled && (!a.enabled || sameRanges(a.blocks, b.blocks));
}

function samePeriods(a: readonly UnavailablePeriod[], b: readonly UnavailablePeriod[]): boolean {
  return a.length === b.length && a.every((period, index) => {
    const other = b[index];
    return period.id === other.id && period.start === other.start && period.end === other.end && period.note === other.note;
  });
}

/** The parts of the page a change can be in, worded for "You changed your …". */
export type ChangedArea = "weekly hours" | "unavailable days" | "booking rules" | "time zone";

/** What differs between the saved settings and the draft, in page order; empty when nothing is unsaved. */
export function changedAreas(saved: AvailabilitySettings, draft: AvailabilitySettings): ChangedArea[] {
  const areas: ChangedArea[] = [];
  if (WEEKDAYS.some((day) => !sameDay(saved.weeklyHours[day], draft.weeklyHours[day]))) areas.push("weekly hours");
  if (!samePeriods(saved.unavailable, draft.unavailable)) areas.push("unavailable days");
  if (!sameRules(saved.rules, draft.rules)) areas.push("booking rules");
  if (saved.timezone !== draft.timezone) areas.push("time zone");
  return areas;
}

/** Two days "already have these hours" when both are on and hold the same blocks. */
function hasSameHours(a: DaySchedule, b: DaySchedule): boolean {
  return a.enabled && b.enabled && sameRanges(a.blocks, b.blocks);
}

const WORKDAYS: readonly Weekday[] = ["monday", "tuesday", "wednesday", "thursday", "friday"];

/**
 * The days offered when copying `from`'s hours: days that already match are shown but cannot be picked, and the
 * workdays that differ start ticked (Figma C26). When every workday already matches, the other days that are on start
 * ticked instead (Figma C26b).
 */
export function copyTargets(hours: WeeklyHours, from: Weekday): { sameHours: Weekday[]; preselected: Weekday[] } {
  const others = WEEKDAYS.filter((day) => day !== from);
  const sameHours = others.filter((day) => hasSameHours(hours[from], hours[day]));
  const candidates = others.filter((day) => !sameHours.includes(day));
  const workdays = candidates.filter((day) => WORKDAYS.includes(day));
  return { sameHours, preselected: workdays.length > 0 ? workdays : candidates.filter((day) => hours[day].enabled) };
}

/** Copies one day's hours onto others, replacing what they had and turning them on. */
export function copyHours(hours: WeeklyHours, from: Weekday, to: readonly Weekday[]): WeeklyHours {
  const next = { ...hours };
  for (const day of to) next[day] = { enabled: true, blocks: hours[from].blocks.map((block) => ({ ...block })) };
  return next;
}

export function addBlock(hours: WeeklyHours, day: Weekday, block: TimeRange): WeeklyHours {
  return { ...hours, [day]: { enabled: true, blocks: sortRanges([...hours[day].blocks, block]) } };
}

export function setDayEnabled(hours: WeeklyHours, day: Weekday, enabled: boolean): WeeklyHours {
  return { ...hours, [day]: { ...hours[day], enabled } };
}
