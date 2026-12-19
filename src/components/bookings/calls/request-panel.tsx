"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { Button } from "@/components/bookings/bookings-ui";
import { Avatar, CallKindIcon, RespondChip, TagChip } from "@/components/bookings/calls/calls-ui";
import { Modal } from "@/components/ui/modal";
import { type CallRequest, firstName, formatCallSlot, formatOtherRequests, formatPrice } from "@/lib/bookings/calls";

const TITLE_ID = "request-panel-title";

interface RequestPanelProps {
  request: CallRequest;
  onClose: () => void;
  onDecline: () => void;
  onAccept: () => void;
}

/** Figma C23 "View details · Fan request": the whole request in a panel from the right, with Decline and Accept. */
export function RequestPanel({ request, onClose, onDecline, onAccept }: RequestPanelProps) {
  const name = firstName(request.name);

  return (
    <Modal titleId={TITLE_ID} placement="side" onClose={onClose}>
      <div className="flex h-full w-[500px] max-w-full flex-col gap-5 rounded-l-2xl bg-white p-7 shadow-[-8px_0_32px_#00000029] max-sm:p-5">
        <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto">
          <header className="flex items-start gap-4">
            <Avatar name={request.name} size="lg" />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <h2 id={TITLE_ID} className="text-[19px] font-semibold leading-normal text-[#18171d]">{request.name}</h2>
              <p className="text-[13px] leading-normal text-[#5f5f69]">{request.handle} · Fan since {request.fanSince}</p>
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                <TagChip>{request.history}</TagChip>
                <RespondChip hours={request.respondWithinHours} />
              </div>
            </div>
            <button
              type="button"
              aria-label="Close"
              onClick={onClose}
              className="flex size-8 shrink-0 items-center justify-center rounded-lg text-base leading-none text-[#5f5f69] hover:bg-[#f5f6f9]"
            >
              <span aria-hidden="true">✕</span>
            </button>
          </header>

          <hr className="border-[#e2e0e6]" />

          <dl className="flex flex-col gap-3.5">
            <Detail icon={<CallKindIcon kind={request.kind} size={15} />} label="Call" value={`${request.kind} call · ${request.length} min`} />
            <Detail
              icon={<Image src="/images/calls/icon-calendar-15.svg" alt="" width={15} height={15} />}
              label="When"
              // Requests are stored in the creator's time zone, India Standard Time in this demo.
              value={`${formatCallSlot(request)} IST`}
              note={request.otherRequests > 0 ? `${formatOtherRequests(request)} — the first one you accept gets the slot` : undefined}
            />
            <Detail
              icon={<Image src="/images/calls/icon-wallet-15.svg" alt="" width={15} height={15} />}
              label="Payment"
              value={`${formatPrice(request.price)} paid`}
              note={`Held safely until you accept. Refunded to ${name} automatically if you decline.`}
            />
          </dl>

          <figure className="flex flex-col gap-1.5 rounded-xl bg-[#f5f6f9] px-4 py-3.5">
            <figcaption className="text-xs font-semibold leading-normal text-[#5f5f69]">Message from {name}</figcaption>
            <blockquote className="text-sm leading-[21px] text-[#353241]">“{request.message}”</blockquote>
          </figure>
        </div>

        <footer className="flex justify-end gap-2 border-t border-[#e2e0e6] pt-4">
          <Button variant="dangerOutline" onClick={onDecline} aria-haspopup="dialog">Decline</Button>
          <Button onClick={onAccept}>Accept</Button>
        </footer>
      </div>
    </Modal>
  );
}

interface DetailProps {
  icon: ReactNode;
  label: string;
  value: string;
  note?: string;
}

function Detail({ icon, label, value, note }: DetailProps) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#f5f6f9]">{icon}</span>
      <div className="flex min-w-0 flex-col">
        <dt className="text-xs leading-normal text-[#5f5f69]">{label}</dt>
        <dd className="text-sm font-semibold leading-normal text-[#18171d]">{value}</dd>
        {note ? <dd className="text-xs leading-[17px] text-[#8a8a96]">{note}</dd> : null}
      </div>
    </div>
  );
}
