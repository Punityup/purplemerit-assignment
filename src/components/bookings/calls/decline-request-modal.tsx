"use client";

import Image from "next/image";
import { useId, useState } from "react";
import type { FormEvent } from "react";
import { Button, Checkbox } from "@/components/bookings/bookings-ui";
import { Modal } from "@/components/ui/modal";
import { type CallRequest, firstName, formatCallStart, formatCallType, formatPrice } from "@/lib/bookings/calls";
import type { IsoDate } from "@/lib/bookings/dates";

const REASONS = ["I’m not available then", "Not something I offer", "Fully booked this week", "Other"] as const;
type Reason = (typeof REASONS)[number];

const MESSAGE_MAX = 300;

interface DeclineRequestModalProps {
  request: CallRequest;
  today: IsoDate;
  onCancel: () => void;
  onDecline: () => void;
}

/**
 * Figma C36 "Decline · Fan": pick a reason, optionally write to the fan and send the booking link, then decline. With
 * no backend the reason, message and link choice go nowhere; declining removes the request and refunds the fan.
 */
export function DeclineRequestModal({ request, today, onCancel, onDecline }: DeclineRequestModalProps) {
  const id = useId();
  const titleId = `${id}-title`;
  const name = firstName(request.name);
  const [reason, setReason] = useState<Reason>(REASONS[0]);
  const [message, setMessage] = useState("");
  const [sendLink, setSendLink] = useState(true);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onDecline();
  }

  return (
    <Modal titleId={titleId} descriptionId={`${id}-summary`} onClose={onCancel}>
      <form onSubmit={submit} className="flex w-[560px] max-w-full flex-col gap-[18px] rounded-[18px] bg-white p-7 max-sm:p-5">
        <header className="flex items-start gap-4">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h2 id={titleId} className="text-[19px] font-semibold leading-normal text-[#18171d]">Decline {name}’s request?</h2>
            <p id={`${id}-summary`} className="text-[13px] leading-normal text-[#5f5f69]">
              {formatCallStart(request, today)} · {formatCallType(request)} · {formatPrice(request.price)}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={onCancel}
            className="flex size-8 shrink-0 items-center justify-center rounded-lg text-base leading-none text-[#5f5f69] hover:bg-[#f5f6f9]"
          >
            <span aria-hidden="true">✕</span>
          </button>
        </header>

        <fieldset className="flex flex-col gap-2.5">
          <legend className="pb-2.5 text-[13px] font-semibold leading-normal text-[#353241]">Reason</legend>
          <div className="flex flex-wrap gap-2">
            {REASONS.map((option) => (
              <label
                key={option}
                className={`cursor-pointer rounded-full border px-3 py-[7px] text-[13px] font-medium leading-normal has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#7c5cfc] ${
                  reason === option ? "border-[#18171d] bg-[#18171d] text-white" : "border-[#e2e0e6] bg-white text-[#18171d] hover:bg-[#f5f6f9]"
                }`}
              >
                <input
                  type="radio"
                  name={`${id}-reason`}
                  value={option}
                  checked={reason === option}
                  onChange={() => setReason(option)}
                  className="sr-only"
                />
                {option}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="flex flex-col gap-2">
          <div className="flex flex-col gap-0.5">
            <label htmlFor={`${id}-message`} className="text-[13px] font-semibold leading-normal text-[#353241]">
              Message for {name} <span className="pl-1 font-normal text-[#8a8a96]">(optional)</span>
            </label>
            <p id={`${id}-message-help`} className="text-xs leading-[17px] text-[#5f5f69]">{name} will see this. A short note on why helps.</p>
          </div>
          <div className="flex flex-col gap-1 rounded-[10px] border-[1.5px] border-[#e2e0e6] px-3.5 pb-2.5 pt-3 focus-within:border-[#18171d]">
            <textarea
              id={`${id}-message`}
              value={message}
              maxLength={MESSAGE_MAX}
              rows={2}
              aria-describedby={`${id}-message-help ${id}-message-count`}
              onChange={(event) => setMessage(event.target.value)}
              placeholder={`e.g. “So sorry ${name}, I’m travelling that day — would love to chat another time!”`}
              className="resize-none bg-transparent text-sm leading-[21px] text-[#18171d] outline-none placeholder:text-[#a09fa8]"
            />
            <p id={`${id}-message-count`} className="self-end text-[11px] leading-normal text-[#8a8a96]">
              {message.length} / {MESSAGE_MAX}
            </p>
          </div>
        </div>

        <label className="flex cursor-pointer items-start gap-2.5">
          <span className="pt-0.5">
            <Checkbox checked={sendLink} onChange={setSendLink} size="sm" />
          </span>
          <span className="flex flex-col gap-0.5">
            <span className="text-sm font-medium leading-normal text-[#18171d]">Send my booking link so {name} can pick another time</span>
            <span className="text-xs leading-normal text-[#5f5f69]">They’ll see your open times for the next 30 days.</span>
          </span>
        </label>

        <p className="flex items-start gap-2 rounded-[10px] bg-[#f5f6f9] px-3 py-2.5 text-xs leading-[17px] text-[#353241]">
          <Image src="/images/calls/icon-wallet-14.svg" alt="" width={14} height={14} className="mt-px shrink-0" />
          {name} gets {formatPrice(request.price)} back automatically. The slot opens up for others.
        </p>

        <footer className="flex justify-end gap-2">
          <Button variant="outline" onClick={onCancel}>Cancel</Button>
          <Button type="submit" variant="danger">Decline request</Button>
        </footer>
      </form>
    </Modal>
  );
}
