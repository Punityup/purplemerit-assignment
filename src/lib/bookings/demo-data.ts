/**
 * Stand-ins for the backend, which is out of scope for this assignment. Values match the Figma "Bookings" frames so
 * every designed state can be reached.
 */

import type { AvailabilitySettings } from "@/lib/bookings/availability";
import { RECOMMENDED_RULES } from "@/lib/bookings/availability";
import type { BookedCall, Call, CallRequest } from "@/lib/bookings/calls";
import type { IsoDate } from "@/lib/bookings/dates";
import { type Minutes, toMinutes } from "@/lib/bookings/time";

/**
 * "Today" for the availability calendar. Fixed to the week shown in Figma (October 2026), so the designed dates line
 * up and the server and the browser always render the same calendar.
 */
export const DEMO_TODAY: IsoDate = "2026-10-12";

/** Creator shown in the dashboard sidebar and on the booking link, as in Figma. */
export const DEMO_CREATOR = {
  initials: "AK",
  websiteUrl: "creators.app/aanya",
  bookingUrl: "creator.link/aisha",
  account: { initials: "KD", name: "Karina Dang", email: "karinadang.design@gmail.com" },
} as const;

const hours = (start: number, end: number) => ({ start: toMinutes(start), end: toMinutes(end) });

/** Availability before the creator changes anything (Figma C5). */
export const DEMO_AVAILABILITY: AvailabilitySettings = {
  timezone: "Asia/Kolkata",
  weeklyHours: {
    monday: { enabled: true, blocks: [hours(10, 13), hours(15, 18)] },
    tuesday: { enabled: true, blocks: [hours(10, 13), hours(14, 18)] },
    wednesday: { enabled: true, blocks: [hours(10, 18)] },
    thursday: { enabled: true, blocks: [hours(11, 13), hours(14, 18)] },
    friday: { enabled: true, blocks: [hours(10, 16)] },
    saturday: { enabled: true, blocks: [hours(11, 14)] },
    sunday: { enabled: false, blocks: [] },
  },
  unavailable: [{ id: "travelling", start: "2026-10-15", end: "2026-10-18", note: "Travelling" }],
  rules: RECOMMENDED_RULES,
};

/**
 * Brand calls already booked. They are not part of the fans' calls list, but Figma C27 warns about them alongside
 * the fan calls when new unavailable days cover them.
 */
export const DEMO_BRAND_CALLS: readonly BookedCall[] = [
  { id: "mamaearth", name: "Mamaearth", date: "2026-10-22", start: toMinutes(14), kind: "Video" },
];

/** How long "Saving…" shows before the save completes, standing in for a network request. */
export const DEMO_SAVE_DELAY_MS = 900;

/** Time on the demo clock when the dashboard opens: 2h 15m before Kabir's call, as in Figma C1. */
export const DEMO_CLOCK_START: Minutes = toMinutes(13, 45);

/**
 * Booked calls on the Calls landing (Figma C1). The Figma frames sit in an earlier week; the dates move to the week
 * of DEMO_TODAY so they agree with the availability (Ananya's call is the one Figma C27 warns about).
 */
export const DEMO_UPCOMING_CALLS: readonly Call[] = [
  { id: "kabir", name: "Kabir Singh", date: DEMO_TODAY, start: toMinutes(16), length: 30, kind: "Video", price: 1500 },
  { id: "ananya", name: "Ananya Rao", date: "2026-10-21", start: toMinutes(18), length: 15, kind: "Voice", price: 800 },
  { id: "meera", name: "Meera Iyer", date: "2026-10-24", start: toMinutes(12), length: 30, kind: "Video", price: 1500 },
];

/** Requests waiting for an answer (Figma C1 and C23). */
export const DEMO_CALL_REQUESTS: readonly CallRequest[] = [
  {
    id: "priya",
    name: "Priya Sharma",
    handle: "@priya.wellness",
    history: "First-time booking",
    fanSince: "Aug 2026",
    date: "2026-10-22",
    start: toMinutes(16),
    length: 30,
    kind: "Video",
    price: 1500,
    respondWithinHours: 22,
    otherRequests: 1,
    message: "Excited to chat about my wellness routine — first time booking! I’d love tips on building a morning habit.",
  },
  {
    id: "rohan",
    name: "Rohan Mehta",
    handle: "@rohan.lifts",
    history: "Booked 2 calls before",
    fanSince: "Mar 2026",
    date: "2026-10-23",
    start: toMinutes(11),
    length: 15,
    kind: "Voice",
    price: 800,
    respondWithinHours: 40,
    otherRequests: 0,
    message: "Quick fitness Q&A, following up on your last reel.",
  },
];

export interface CallStat {
  label: string;
  value: number;
  /** Change since last week. */
  change: number;
}

/** Totals across the top of the Calls landing (Figma C1). */
export const DEMO_CALL_STATS: readonly CallStat[] = [
  { label: "Total live streams", value: 1000, change: 12 },
  { label: "Total video calls", value: 1000, change: 12 },
  { label: "Total audio calls", value: 1000, change: 12 },
  { label: "Total bookings", value: 1000, change: 12 },
];
