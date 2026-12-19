/**
 * 1:1 calls: the requests waiting for an answer and the calls already booked, plus the timing rules behind the
 * "Starts in…", "Join" and "Live" states (Figma C1, C48, C50, C51 and C51b).
 */

import { type IsoDate, daysBetween, formatDayLong } from "@/lib/bookings/dates";
import { pluralize } from "@/lib/bookings/text";
import { type Minutes, type TimeRange, formatRange, formatTime } from "@/lib/bookings/time";

export type CallKind = "Video" | "Voice";

/** A booked call. Times are in the creator's time zone. */
export interface Call {
  id: string;
  name: string;
  date: IsoDate;
  start: Minutes;
  /** Length in minutes. */
  length: number;
  kind: CallKind;
  /** Price in rupees. */
  price: number;
}

/** What a warning about a booked call needs; brand calls, which have no fan price, share it. */
export type BookedCall = Pick<Call, "id" | "name" | "date" | "start" | "kind">;

/** A fan's request to book a call, waiting for the creator to accept or decline it. */
export interface CallRequest extends Call {
  handle: string;
  /** "First-time booking" or "Booked 2 calls before". */
  history: string;
  /** Month the fan started following, as "Aug 2026". */
  fanSince: string;
  /** Hours left before the request expires unanswered. */
  respondWithinHours: number;
  /** Other requests for the same time; whichever is accepted first gets the slot. */
  otherRequests: number;
  message: string;
}

/** The join buttons open this many minutes before a call starts. */
export const JOIN_WINDOW_MINUTES = 10;
/** The "Starts in N min" reminder appears this many minutes before a call (Figma C51). */
export const REMINDER_LEAD_MINUTES = 30;
/** "Remind me in 5 min" */
export const SNOOZE_MINUTES = 5;

const MINUTES_PER_DAY = 24 * 60;

/**
 * Where a call stands: still ahead, open to join (the last 10 minutes), live, or over. Over calls leave the upcoming
 * list.
 */
export type CallPhase = "ahead" | "joinable" | "live" | "over";

/** A call that is still on the list, with where it stands. */
export interface ActiveCall {
  call: Call;
  phase: Exclude<CallPhase, "over">;
}

/** The calls that are not over yet, each with its phase at `now`. */
export function activeCalls(calls: readonly Call[], today: IsoDate, now: Minutes): ActiveCall[] {
  return calls.flatMap((call) => {
    const phase = callPhase(call, today, now);
    return phase === "over" ? [] : [{ call, phase }];
  });
}

/** Start and end in minutes from midnight on `today`, so calls on any day compare with the demo clock. */
function callWindow(call: Call, today: IsoDate): TimeRange {
  const start = daysBetween(today, call.date) * MINUTES_PER_DAY + call.start;
  return { start, end: start + call.length };
}

export function callPhase(call: Call, today: IsoDate, now: Minutes): CallPhase {
  const { start, end } = callWindow(call, today);
  if (now >= end) return "over";
  if (now >= start) return "live";
  if (now >= start - JOIN_WINDOW_MINUTES) return "joinable";
  return "ahead";
}

/** Calls in the order they happen. */
export function sortCalls<T extends Pick<Call, "date" | "start">>(calls: readonly T[]): T[] {
  return [...calls].sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start);
}

/** Whole minutes until a call starts; 0 once it has. */
export function minutesUntil(call: Call, today: IsoDate, now: Minutes): number {
  return Math.max(0, callWindow(call, today).start - now);
}

/** "8 min", "2h 15m", "3h", or "9 days" for a call on a later day. */
export function formatCountdown(call: Call, today: IsoDate, now: Minutes): string {
  const days = daysBetween(today, call.date);
  if (days > 0) return pluralize(days, "day");
  const minutes = minutesUntil(call, today, now);
  if (minutes < 60) return `${minutes} min`;
  const rest = minutes % 60;
  return rest ? `${Math.floor(minutes / 60)}h ${rest}m` : `${Math.floor(minutes / 60)}h`;
}

/** Whole minutes since a live call started, at least 1. */
export function minutesSinceStart(call: Call, today: IsoDate, now: Minutes): number {
  return Math.max(1, now - callWindow(call, today).start);
}

/** "Priya" */
export function firstName(name: string): string {
  return name.split(" ")[0];
}

/** The letter on a call's avatar. */
export function initial(name: string): string {
  return name.charAt(0).toUpperCase();
}

const RUPEES = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

/** "₹1,500" */
export function formatPrice(rupees: number): string {
  return RUPEES.format(rupees);
}

/** "Video · 30 min" */
export function formatCallType(call: Call): string {
  return `${call.kind} · ${call.length} min`;
}

export function callTimes(call: Call): TimeRange {
  return { start: call.start, end: call.start + call.length };
}

/** "Thu, Oct 22 · 4:00 – 4:30 PM" */
export function formatCallSlot(call: Call): string {
  return `${formatDayLong(call.date)} · ${formatRange(callTimes(call))}`;
}

/** "Today · 4:00 PM" or "Wed, Oct 21 · 6:00 PM" */
export function formatCallStart(call: Call, today: IsoDate): string {
  return `${call.date === today ? "Today" : formatDayLong(call.date)} · ${formatTime(call.start)}`;
}

/** When the join buttons open: "3:50 PM". */
export function formatJoinOpens(call: Call): string {
  return formatTime(call.start - JOIN_WINDOW_MINUTES);
}

/** Reads the demo clock's start from "?at=HH:MM" (24-hour); anything else gives null. */
export function parseClockParam(value: string | null): Minutes | null {
  const match = value?.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return hours < 24 && minutes < 60 ? hours * 60 + minutes : null;
}

/** "1 other request for this time" */
export function formatOtherRequests(request: CallRequest): string {
  return `${pluralize(request.otherRequests, "other request")} for this time`;
}
