"use client";

import { useState } from "react";
import { AddUnavailableDaysModal } from "@/components/bookings/availability/add-unavailable-days-modal";
import { Button, Card } from "@/components/bookings/bookings-ui";
import type { UnavailablePeriod } from "@/lib/bookings/availability";
import { formatRangeBadge, formatRangeShort } from "@/lib/bookings/dates";

interface UnavailableDaysCardProps {
  periods: readonly UnavailablePeriod[];
  onChange: (periods: UnavailablePeriod[]) => void;
}

/** Figma "Card / Unavailable days" (C5), which opens "Add unavailable days" (C27). */
export function UnavailableDaysCard({ periods, onChange }: UnavailableDaysCardProps) {
  const [adding, setAdding] = useState(false);
  const sorted = [...periods].sort((a, b) => a.start.localeCompare(b.start));

  return (
    <Card title="Unavailable days" description="No one can book you on these days. If your AI agent is on, it still takes brand calls.">
      {sorted.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {sorted.map((period) => (
            <UnavailablePeriodRow key={period.id} period={period} onRemove={() => onChange(periods.filter((item) => item.id !== period.id))} />
          ))}
        </ul>
      ) : null}

      <Button variant="secondary" size="sm" className="w-full" onClick={() => setAdding(true)}>
        Add unavailable days
      </Button>

      {adding ? (
        <AddUnavailableDaysModal
          existing={periods}
          onClose={() => setAdding(false)}
          onAdd={(period) => {
            onChange([...periods, period]);
            setAdding(false);
          }}
        />
      ) : null}
    </Card>
  );
}

function UnavailablePeriodRow({ period, onRemove }: { period: UnavailablePeriod; onRemove: () => void }) {
  const badge = formatRangeBadge(period);

  return (
    <li className="flex items-center gap-3 rounded-[10px] bg-[#f5f6f9] px-3 py-2.5 leading-normal">
      <span className="flex w-11 shrink-0 flex-col items-center font-semibold">
        <span className="text-[10px] text-[#8a8a96]">{badge.month}</span>
        <span className="whitespace-nowrap text-[15px] text-[#18171d]">{badge.days}</span>
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        {period.note ? <span className="truncate text-[13px] font-semibold text-[#18171d]">{period.note}</span> : null}
        <span className={period.note ? "text-xs text-[#5f5f69]" : "text-[13px] font-semibold text-[#18171d]"}>Unavailable all day</span>
      </span>
      <button
        type="button"
        aria-label={`Remove unavailable days ${formatRangeShort(period)}`}
        onClick={onRemove}
        className="flex size-6 shrink-0 items-center justify-center rounded-md text-xs text-[#8a8a96] hover:bg-white hover:text-[#18171d]"
      >
        <span aria-hidden="true">✕</span>
      </button>
    </li>
  );
}
