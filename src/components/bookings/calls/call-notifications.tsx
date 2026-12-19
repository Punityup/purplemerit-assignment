"use client";

import Image from "next/image";
import { useState } from "react";
import { useBookings } from "@/components/bookings/bookings-provider";
import { Button } from "@/components/bookings/bookings-ui";
import { useCalls } from "@/components/bookings/calls/calls-provider";
import { Avatar } from "@/components/bookings/calls/calls-ui";
import { useDemoClock } from "@/components/bookings/calls/use-demo-clock";
import { type Call, REMINDER_LEAD_MINUTES, SNOOZE_MINUTES, callPhase, firstName, formatCallType, minutesUntil } from "@/lib/bookings/calls";
import { DEMO_TODAY } from "@/lib/bookings/demo-data";
import type { Minutes } from "@/lib/bookings/time";

type Notice = { kind: "reminder"; call: Call; minutes: number } | { kind: "live"; call: Call };

/** Notices the creator closed, as "<call id>:<kind>", so each shows at most once per call. */
type Dismissed = ReadonlySet<string>;

function noticeKey(notice: Notice): string {
  return `${notice.call.id}:${notice.kind}`;
}

/**
 * The notice due now for today's next call: "Starts in N min" from 30 minutes before (C51) unless snoozed, then
 * "Live now" once it starts (C51b).
 */
function dueNotice(calls: readonly Call[], now: Minutes, dismissed: Dismissed, snoozedUntil: Readonly<Record<string, Minutes>>): Notice | null {
  const call = calls.find((item) => item.date === DEMO_TODAY && callPhase(item, DEMO_TODAY, now) !== "over");
  if (!call) return null;

  const notice: Notice | null =
    callPhase(call, DEMO_TODAY, now) === "live"
      ? { kind: "live", call }
      : minutesUntil(call, DEMO_TODAY, now) <= REMINDER_LEAD_MINUTES && now >= (snoozedUntil[call.id] ?? 0)
        ? { kind: "reminder", call, minutes: minutesUntil(call, DEMO_TODAY, now) }
        : null;
  return notice && !dismissed.has(noticeKey(notice)) ? notice : null;
}

/**
 * Figma C51 and C51b: the call reminder in the top-right corner of every dashboard page. Nothing shows before bookings
 * are set up, because a first-time creator has no calls yet. The call lobby is not part of this assignment, so "Open
 * lobby" and "Join now" have nowhere to go yet.
 */
export function CallNotifications() {
  const { isSetUp } = useBookings();
  const { upcoming } = useCalls();
  const now = useDemoClock();
  const [dismissed, setDismissed] = useState<Dismissed>(() => new Set());
  const [snoozedUntil, setSnoozedUntil] = useState<Readonly<Record<string, Minutes>>>({});

  const notice = isSetUp ? dueNotice(upcoming, now, dismissed, snoozedUntil) : null;
  const title = !notice
    ? ""
    : notice.kind === "live"
      ? `${firstName(notice.call.name)} is waiting — your call has started`
      : `Your call with ${firstName(notice.call.name)} is coming up`;
  const dismiss = (current: Notice) => setDismissed((keys) => new Set(keys).add(noticeKey(current)));

  return (
    <div
      // Below 1024px it sits under the top bar, so it never covers the menu button.
      className="pointer-events-none fixed right-4 top-20 z-30 w-[360px] max-w-[calc(100vw-32px)] lg:right-6 lg:top-6"
    >
      {notice ? (
        <section
          aria-label={notice.kind === "live" ? "Call started" : "Upcoming call"}
          className="pointer-events-auto flex flex-col gap-3 rounded-2xl border border-[#e2e0e6] bg-white p-4 shadow-[0_12px_16px_#0000002e]"
        >
          <div className="flex items-start gap-3">
            <Avatar name={notice.call.name} size="md" />
            <div className="flex min-w-0 flex-1 flex-col gap-[3px] leading-normal">
              {notice.kind === "live" ? (
                <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.4px] text-[#be2828]">
                  <Image src="/images/calls/live-dot-8.svg" alt="" width={8} height={8} />
                  LIVE NOW
                </p>
              ) : (
                <p className="text-[11px] font-semibold uppercase tracking-[0.4px] text-[#5f5f69]">Starts in {notice.minutes} min</p>
              )}
              <h2 className="text-[15px] font-semibold text-[#18171d]">{title}</h2>
              <p className="text-xs text-[#5f5f69]">{notice.call.name} · {formatCallType(notice.call)}</p>
            </div>
            <button
              type="button"
              aria-label="Close"
              onClick={() => dismiss(notice)}
              className="flex size-6 shrink-0 items-center justify-center rounded text-[13px] font-medium leading-none text-[#8a8a96] hover:text-[#18171d]"
            >
              <span aria-hidden="true">✕</span>
            </button>
          </div>
          <div className="flex gap-2">
            {notice.kind === "live" ? (
              <Button variant="outline" size="sm" className="min-w-0 flex-1" onClick={() => dismiss(notice)}>Dismiss</Button>
            ) : (
              <Button
                variant="outline"
                size="sm"
                className="min-w-0 flex-1"
                onClick={() => setSnoozedUntil((times) => ({ ...times, [notice.call.id]: now + SNOOZE_MINUTES }))}
              >
                Remind me in {SNOOZE_MINUTES} min
              </Button>
            )}
            <Button variant={notice.kind === "live" ? "danger" : "primary"} size="sm" aria-disabled="true" className="min-w-0 flex-1">
              <Image src="/images/calls/icon-video-white-14.svg" alt="" width={14} height={14} />
              {notice.kind === "live" ? "Join now" : "Open lobby"}
            </Button>
          </div>
        </section>
      ) : null}
      {/* Announces each new notice once, not every minute the countdown changes. */}
      <p role="status" className="sr-only">{title}</p>
    </div>
  );
}
