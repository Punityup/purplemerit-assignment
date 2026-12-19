"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AiAgentBanner } from "@/components/bookings/calls/ai-agent-banner";
import { CallStats } from "@/components/bookings/calls/call-stats";
import { useCalls } from "@/components/bookings/calls/calls-provider";
import { CaretLabel, SectionHeading } from "@/components/bookings/calls/calls-ui";
import { DeclineRequestModal } from "@/components/bookings/calls/decline-request-modal";
import { NextCallCard } from "@/components/bookings/calls/next-call-card";
import { RequestCard } from "@/components/bookings/calls/request-card";
import { RequestPanel } from "@/components/bookings/calls/request-panel";
import { UPCOMING_TITLE_ID, UpcomingCalls } from "@/components/bookings/calls/upcoming-calls";
import { useDemoClock } from "@/components/bookings/calls/use-demo-clock";
import { activeCalls } from "@/lib/bookings/calls";
import { DEMO_CALL_STATS, DEMO_TODAY } from "@/lib/bookings/demo-data";

const PAGE_TITLE_ID = "calls-title";
const REQUESTS_TITLE_ID = "requests-title";

/**
 * Figma C1 "Calls: Landing (Fans)" and its states: requests to answer, upcoming calls that follow the demo clock (C48,
 * C50), request details (C23), declining with undo (C36, C32) and cancelling every upcoming call (C49). A section with
 * nothing in it is left out, as the design has no empty states for them.
 */
export function CallsLanding() {
  const { requests, upcoming, accept, decline, cancelAllUpcoming } = useCalls();
  const now = useDemoClock();
  const [panelId, setPanelId] = useState<string | null>(null);
  const [declineId, setDeclineId] = useState<string | null>(null);
  // Set when a card or the upcoming list leaves, so focus can move on from the button that went with it.
  const moveFocus = useRef(false);

  const calls = activeCalls(upcoming, DEMO_TODAY, now);
  const next = calls[0];
  const panelRequest = requests.find((request) => request.id === panelId);
  const requestToDecline = requests.find((request) => request.id === declineId);

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    const target = requests.length ? REQUESTS_TITLE_ID : calls.length ? UPCOMING_TITLE_ID : PAGE_TITLE_ID;
    document.getElementById(target)?.focus();
  }, [requests, calls.length]);

  function handleAccept(id: string) {
    moveFocus.current = true;
    setPanelId(null);
    accept(id);
  }

  function handleCancelAll() {
    moveFocus.current = true;
    cancelAllUpcoming();
  }

  function handleDecline(id: string) {
    moveFocus.current = true;
    setDeclineId(null);
    setPanelId(null);
    decline(id);
  }

  return (
    <div className="flex flex-col gap-8 px-5 pb-12 pt-8 sm:px-10">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1 leading-normal">
          <h1 id={PAGE_TITLE_ID} tabIndex={-1} className="text-2xl font-semibold text-[#18171d] outline-none">Bookings</h1>
          <p className="text-sm text-[#5f5f69]">Manage 1:1 call requests from fans and brands, and your upcoming calls.</p>
        </div>
        <Link
          href="/bookings/availability"
          className="flex items-center gap-2 rounded-[10px] border border-[#e2e0e6] bg-white px-[18px] py-[11px] text-sm font-semibold leading-normal text-[#18171d] hover:bg-[#f5f6f9]"
        >
          <Image src="/images/calls/icon-calendar-16.svg" alt="" width={16} height={16} />
          Manage availability &amp; Pricing
        </Link>
      </header>

      <CallStats stats={DEMO_CALL_STATS} />

      <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          {/* Past calls are not part of this assignment, so the link has nowhere to go yet. */}
          <button
            type="button"
            aria-disabled="true"
            className="flex items-center gap-1 self-end rounded text-[13px] font-medium leading-normal text-[#353241]"
          >
            <CaretLabel>Past calls</CaretLabel>
          </button>

          {requests.length ? (
            <section aria-labelledby={REQUESTS_TITLE_ID} className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                <SectionHeading id={REQUESTS_TITLE_ID} label="Needs your response" count={requests.length} />
                <p className="text-xs leading-normal text-[#8a8a96]">Unanswered requests expire after 48h, or 2h before the call</p>
              </div>
              {requests.map((request) => (
                <RequestCard
                  key={request.id}
                  request={request}
                  onViewDetails={() => setPanelId(request.id)}
                  onDecline={() => setDeclineId(request.id)}
                  onAccept={() => handleAccept(request.id)}
                />
              ))}
            </section>
          ) : null}

          {calls.length ? <UpcomingCalls calls={calls} today={DEMO_TODAY} now={now} onCancelAll={handleCancelAll} /> : null}
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:flex xl:w-[340px] xl:shrink-0 xl:flex-col">
          {next ? <NextCallCard call={next.call} phase={next.phase} today={DEMO_TODAY} now={now} /> : null}
          <AiAgentBanner />
        </div>
      </div>

      {panelRequest ? (
        <RequestPanel
          request={panelRequest}
          onClose={() => setPanelId(null)}
          // The decline modal opens over the panel; cancelling it goes back to the panel.
          onDecline={() => setDeclineId(panelRequest.id)}
          onAccept={() => handleAccept(panelRequest.id)}
        />
      ) : null}
      {requestToDecline ? (
        <DeclineRequestModal
          request={requestToDecline}
          today={DEMO_TODAY}
          onCancel={() => setDeclineId(null)}
          onDecline={() => handleDecline(requestToDecline.id)}
        />
      ) : null}
    </div>
  );
}
