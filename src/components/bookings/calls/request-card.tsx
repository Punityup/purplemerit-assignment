import Image from "next/image";
import { Button } from "@/components/bookings/bookings-ui";
import { Avatar, CallKindIcon, CaretLabel, RespondChip } from "@/components/bookings/calls/calls-ui";
import { type CallRequest, formatCallSlot, formatCallType, formatOtherRequests, formatPrice } from "@/lib/bookings/calls";

interface RequestCardProps {
  request: CallRequest;
  onViewDetails: () => void;
  onDecline: () => void;
  onAccept: () => void;
}

/** Figma C1 "Needs your response" card: who, what, when and the price, with Decline and Accept. */
export function RequestCard({ request, onViewDetails, onDecline, onAccept }: RequestCardProps) {
  const nameId = `request-${request.id}-name`;

  return (
    <article aria-labelledby={nameId} className="flex flex-col gap-3.5 rounded-[14px] border border-[#e2e0e6] p-5">
      {/* On phones the price and deadline move under the name, so the name and handle keep their width. */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-3.5">
        <div className="flex min-w-0 flex-1 items-start gap-2">
          <Avatar name={request.name} />
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <h3 id={nameId} className="text-[15px] font-semibold leading-normal text-[#18171d]">{request.name}</h3>
              <span className="flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[11px] font-medium leading-normal text-[#353241]">
                <CallKindIcon kind={request.kind} size={12} />
                {formatCallType(request)}
              </span>
            </div>
            <p className="text-[13px] leading-normal text-[#5f5f69]">{request.handle} · {request.history}</p>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2 pl-8 sm:flex-col sm:items-end sm:gap-1.5 sm:pl-0">
          <p className="text-[15px] font-semibold leading-normal text-[#18171d]">{formatPrice(request.price)}</p>
          <RespondChip hours={request.respondWithinHours} />
        </div>
      </div>

      <div className="flex flex-col items-start gap-2">
        <p className="flex items-center gap-1.5 text-[13px] font-medium leading-normal text-[#353241]">
          <Image src="/images/calls/icon-calendar-14.svg" alt="" width={14} height={14} />
          {formatCallSlot(request)}
        </p>
        {request.otherRequests > 0 ? (
          <p className="flex items-center gap-1.5 rounded-md bg-[#f5f6f9] px-2 py-1 text-[11px] font-medium leading-normal text-[#353241]">
            <Image src="/images/calls/icon-clock-11.svg" alt="" width={11} height={11} />
            {formatOtherRequests(request)} · the first one you accept gets the slot
          </p>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={onViewDetails}
          aria-describedby={nameId}
          aria-haspopup="dialog"
          className="flex items-center gap-1 rounded text-[13px] font-medium leading-normal text-[#353241] hover:text-[#18171d]"
        >
          <CaretLabel>View details</CaretLabel>
        </button>
        <span className="flex-1" />
        <Button variant="outline" size="sm" onClick={onDecline} aria-describedby={nameId} aria-haspopup="dialog">Decline</Button>
        <Button size="sm" onClick={onAccept} aria-describedby={nameId}>Accept</Button>
      </div>
    </article>
  );
}
