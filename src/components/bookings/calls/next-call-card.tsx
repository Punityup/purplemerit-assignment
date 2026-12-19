import type { ReactNode } from "react";
import { Avatar } from "@/components/bookings/calls/calls-ui";
import {
  type ActiveCall,
  JOIN_WINDOW_MINUTES,
  firstName,
  formatCallStart,
  formatCallType,
  formatCountdown,
  formatJoinOpens,
  minutesSinceStart,
} from "@/lib/bookings/calls";
import type { IsoDate } from "@/lib/bookings/dates";
import type { Minutes } from "@/lib/bookings/time";

interface NextCallCardProps extends ActiveCall {
  today: IsoDate;
  now: Minutes;
}

const CARD_BUTTON = "w-full rounded-[10px] px-3.5 py-2 text-[13px] font-semibold leading-normal";

interface CardContent {
  chip: string;
  when: string;
  button: ReactNode;
  note: string;
}

function cardContent({ call, phase, today, now }: NextCallCardProps): CardContent {
  const name = firstName(call.name);
  switch (phase) {
    case "ahead":
      return {
        chip: "Next call",
        when: `in ${formatCountdown(call, today, now)}`,
        button: (
          <button type="button" disabled className={`${CARD_BUTTON} bg-[#2e2d34] text-[#c8c7d0]`}>
            Opens at {formatJoinOpens(call)}
          </button>
        ),
        note: `You can join ${JOIN_WINDOW_MINUTES} minutes before the call.`,
      };
    case "joinable":
      return {
        chip: "Next call",
        when: `in ${formatCountdown(call, today, now)}`,
        button: (
          <button type="button" aria-disabled="true" className={`${CARD_BUTTON} bg-white text-[#18171d]`}>
            Join call
          </button>
        ),
        note: `Check your camera and mic in the lobby before ${name} joins.`,
      };
    case "live":
      return {
        chip: "Live now",
        when: `Started ${minutesSinceStart(call, today, now)} min ago`,
        button: (
          <button type="button" aria-disabled="true" className={`${CARD_BUTTON} bg-[#d94848] text-white`}>
            Join now
          </button>
        ),
        note: `${name} is waiting for you.`,
      };
  }
}

/**
 * Figma "Next Call Card": before the join window it says when joining opens (C1), then offers "Join call" (C48) and,
 * once the call has started, a red "Join now" (C50). The call lobby is not part of this assignment, so the join
 * buttons have nowhere to go yet.
 */
export function NextCallCard(props: NextCallCardProps) {
  const { call, today } = props;
  const content = cardContent(props);

  return (
    <section aria-labelledby="next-call-title" className="flex flex-col gap-3.5 rounded-[14px] bg-[#18171d] p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 id="next-call-title" className="rounded-full bg-[#2e2d34] px-2 py-1 text-[11px] font-medium leading-normal text-[#c8c7d0]">
          {content.chip}
        </h2>
        <p className="text-xs font-medium leading-normal text-[#c8c7d0]">{content.when}</p>
      </div>
      <div className="flex items-center gap-3">
        <Avatar name={call.name} size="dark" />
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="text-[15px] font-semibold leading-normal text-white">{call.name}</p>
          <p className="text-xs leading-normal text-[#c8c7d0]">{formatCallStart(call, today)} · {formatCallType(call)}</p>
        </div>
      </div>
      {content.button}
      <p className="text-[11px] leading-normal text-[#8a8a96]">{content.note}</p>
    </section>
  );
}
