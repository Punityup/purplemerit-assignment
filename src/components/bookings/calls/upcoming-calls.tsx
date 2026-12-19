"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/bookings/bookings-ui";
import { Avatar, CallKindIcon, SectionHeading } from "@/components/bookings/calls/calls-ui";
import { type DismissReason, useDismiss } from "@/components/bookings/use-dismiss";
import { type ActiveCall, type Call, callTimes, formatCallType, formatCountdown, formatPrice } from "@/lib/bookings/calls";
import { type IsoDate, formatWeekday, parts } from "@/lib/bookings/dates";
import { type Minutes, formatRange } from "@/lib/bookings/time";

export const UPCOMING_TITLE_ID = "upcoming-title";

interface UpcomingCallsProps {
  calls: readonly ActiveCall[];
  today: IsoDate;
  now: Minutes;
  onCancelAll: () => void;
}

/** Figma C1 "Upcoming": booked calls, soonest first, whose right side follows the clock (C48, C50). */
export function UpcomingCalls({ calls, today, now, onCancelAll }: UpcomingCallsProps) {
  return (
    <section aria-labelledby={UPCOMING_TITLE_ID} className="flex flex-col gap-3">
      <SectionHeading id={UPCOMING_TITLE_ID} label="Upcoming" count={calls.length} />
      <ul className="divide-y divide-[#e2e0e6] rounded-[14px] border border-[#e2e0e6]">
        {calls.map(({ call, phase }) => (
          <li key={call.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 px-5 py-4">
            <DateBox date={call.date} isToday={call.date === today} />
            <div className="flex min-w-[180px] flex-1 items-start gap-2.5">
              <Avatar name={call.name} />
              <div className="flex min-w-0 flex-col gap-0.5">
                <h3 className="text-sm font-semibold leading-normal text-[#18171d]">{call.name}</h3>
                <p className="flex items-center gap-1.5 text-[13px] leading-normal text-[#5f5f69]">
                  <CallKindIcon kind={call.kind} size={13} />
                  <span className="sm:truncate">{formatRange(callTimes(call))} · {formatCallType(call)} · {formatPrice(call.price)}</span>
                </p>
              </div>
            </div>
            <div className="ml-auto flex items-center gap-3">
              <CallStatus call={call} phase={phase} isToday={call.date === today} countdown={formatCountdown(call, today, now)} />
              <MoreMenu name={call.name} onCancelAll={onCancelAll} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The day tile: dark "TODAY" for today, grey weekday otherwise. */
function DateBox({ date, isToday }: { date: IsoDate; isToday: boolean }) {
  return (
    <time
      dateTime={date}
      className={`flex w-14 shrink-0 flex-col items-center rounded-[10px] py-2 leading-normal ${isToday ? "bg-[#18171d]" : "bg-[#f5f6f9]"}`}
    >
      <span className={`text-[10px] font-semibold uppercase tracking-[0.5px] ${isToday ? "text-[#c8c7d0]" : "text-[#8a8a96]"}`}>
        {isToday ? "Today" : formatWeekday(date)}
      </span>
      <span className={`text-lg font-semibold ${isToday ? "text-white" : "text-[#18171d]"}`}>{parts(date).day}</span>
    </time>
  );
}

interface CallStatusProps {
  call: Call;
  phase: ActiveCall["phase"];
  isToday: boolean;
  countdown: string;
}

/**
 * Today's call counts down (C1), turns green with "Join" in its last 10 minutes (C48) and red with "Join now" once it
 * starts (C50). Later calls show "Details". Neither the call lobby nor a call details page is part of this assignment,
 * so those buttons have nowhere to go yet.
 */
function CallStatus({ call, phase, isToday, countdown }: CallStatusProps) {
  if (phase === "live") {
    return (
      <>
        <span className="flex items-center gap-1.5 rounded-full bg-[#ffebeb] px-2.5 py-1.5 text-xs font-medium leading-normal text-[#be2828]">
          <Image src="/images/calls/live-dot-6.svg" alt="" width={6} height={6} />
          Live
        </span>
        <JoinButton variant="danger" label="Join now" name={call.name} />
      </>
    );
  }
  if (phase === "joinable") {
    return (
      <>
        <CountdownChip tone="green" text={`Starts in ${countdown}`} />
        <JoinButton variant="primary" label="Join" name={call.name} />
      </>
    );
  }
  if (isToday) return <CountdownChip tone="plain" text={`Starts in ${countdown}`} />;
  return (
    <Button variant="outline" size="sm" aria-disabled="true" aria-label={`Details for ${call.name}’s call`}>
      Details
    </Button>
  );
}

function CountdownChip({ tone, text }: { tone: "plain" | "green"; text: string }) {
  const green = tone === "green";
  return (
    <span
      className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-medium leading-normal ${green ? "bg-[#eafaf0] text-[#2e9260]" : "bg-white text-[#353241]"}`}
    >
      <Image src={green ? "/images/calls/icon-clock-green-12.svg" : "/images/calls/icon-clock-12.svg"} alt="" width={12} height={12} />
      {text}
    </span>
  );
}

function JoinButton({ variant, label, name }: { variant: "primary" | "danger"; label: string; name: string }) {
  return (
    <Button variant={variant} size="sm" aria-disabled="true" aria-label={`${label}: call with ${name}`}>
      <Image src="/images/calls/icon-video-white-14.svg" alt="" width={14} height={14} />
      {label}
    </Button>
  );
}

/** The row's "⋯" button and its menu (Figma C49). */
function MoreMenu({ name, onCancelAll }: { name: string; onCancelAll: () => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const itemRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  const dismiss = useCallback((reason: DismissReason) => {
    setOpen(false);
    if (reason === "escape") buttonRef.current?.focus();
  }, []);
  useDismiss(containerRef, open, dismiss);

  useEffect(() => {
    if (open) itemRef.current?.focus();
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-label={`More options for ${name}’s call`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex size-[34px] items-center justify-center rounded-lg text-base font-bold leading-none text-[#353241] hover:bg-[#f5f6f9]"
      >
        <span aria-hidden="true">⋯</span>
      </button>
      {open ? (
        <div
          role="menu"
          aria-label={`Options for ${name}’s call`}
          // Tabbing away closes the menu, like Escape but leaving focus where it went.
          onBlur={(event) => {
            if (!containerRef.current?.contains(event.relatedTarget as Node | null)) setOpen(false);
          }}
          className="absolute right-0 top-full z-20 mt-1 w-[200px] rounded-xl border border-[#e2e0e6] bg-[#e5484d] p-1.5 shadow-[0_8px_12px_#0000001f]"
        >
          <button
            ref={itemRef}
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onCancelAll();
            }}
            className="w-full rounded-lg px-2.5 py-[9px] text-left text-[13px] font-medium leading-normal text-white hover:bg-[#d13c41] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-white"
          >
            Cancel all upcoming calls
          </button>
        </div>
      ) : null}
    </div>
  );
}
