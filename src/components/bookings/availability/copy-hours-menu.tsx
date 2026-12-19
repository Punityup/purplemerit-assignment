"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { type DismissReason, useDismiss } from "@/components/bookings/use-dismiss";
import { Button, Checkbox } from "@/components/bookings/bookings-ui";
import { WEEKDAYS, WEEKDAY_NAMES, type Weekday, type WeeklyHours, copyTargets } from "@/lib/bookings/availability";
import { joinWithAnd } from "@/lib/bookings/text";
import { formatRange } from "@/lib/bookings/time";

interface CopyHoursMenuProps {
  from: Weekday;
  hours: WeeklyHours;
  disabled: boolean;
  onCopy: (days: Weekday[]) => void;
}

/** The row's "Copy" link and its "Copy hours" popover (Figma C26, and C26b when some days already match). */
export function CopyHoursMenu({ from, hours, disabled, onCopy }: CopyHoursMenuProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  const close = useCallback((restoreFocus: boolean) => {
    setOpen(false);
    if (restoreFocus) buttonRef.current?.focus();
  }, []);

  const dismiss = useCallback((reason: DismissReason) => close(reason === "escape"), [close]);
  useDismiss(containerRef, open, dismiss);

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        ref={buttonRef}
        type="button"
        aria-label={`Copy ${WEEKDAY_NAMES[from].long}’s hours`}
        aria-haspopup="dialog"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => setOpen((value) => !value)}
        className="rounded px-1 py-0.5 text-xs font-medium leading-normal text-[#8a8a96] hover:enabled:text-[#18171d] disabled:cursor-not-allowed"
      >
        Copy
      </button>
      {open ? (
        <CopyHoursPopover
          from={from}
          hours={hours}
          onCancel={() => close(true)}
          onCopy={(days) => {
            onCopy(days);
            close(true);
          }}
        />
      ) : null}
    </div>
  );
}

interface CopyHoursPopoverProps {
  from: Weekday;
  hours: WeeklyHours;
  onCancel: () => void;
  onCopy: (days: Weekday[]) => void;
}

function CopyHoursPopover({ from, hours, onCancel, onCopy }: CopyHoursPopoverProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const [{ sameHours, preselected }] = useState(() => copyTargets(hours, from));
  const [selected, setSelected] = useState<ReadonlySet<Weekday>>(() => new Set(preselected));
  const others = WEEKDAYS.filter((day) => day !== from);
  const picked = others.filter((day) => selected.has(day));

  useEffect(() => {
    panelRef.current?.querySelector<HTMLInputElement>("input:not(:disabled)")?.focus();
  }, []);

  function toggle(day: Weekday, checked: boolean) {
    setSelected((current) => {
      const next = new Set(current);
      if (checked) next.add(day);
      else next.delete(day);
      return next;
    });
  }

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-labelledby={titleId}
      className="absolute right-0 top-full z-30 mt-2 flex w-[280px] max-w-[calc(100vw-32px)] flex-col gap-2.5 rounded-xl border border-[#e6e3de] bg-white p-4 leading-normal shadow-[0_8px_12px_#00000029]"
    >
      <h3 id={titleId} className="text-sm font-semibold text-[#18171d]">
        Copy {WEEKDAY_NAMES[from].long}’s hours to
      </h3>
      <p className="text-xs text-[#5f5f69]">{hours[from].blocks.map(formatRange).join(", ")}</p>

      {sameHours.length > 0 ? (
        <p className="rounded-lg bg-[#f3f2f0] px-2.5 py-2 text-xs leading-4 text-[#353241]">
          {joinWithAnd(sameHours.map((day) => WEEKDAY_NAMES[day].short))} already {sameHours.length === 1 ? "has" : "have"} these hours — nothing to copy there.
        </p>
      ) : null}

      <ul className="flex flex-col gap-2.5">
        {others.map((day) => {
          const same = sameHours.includes(day);
          return (
            <li key={day}>
              <label className={`flex items-center gap-2.5 py-1 ${same ? "cursor-not-allowed" : "cursor-pointer"}`}>
                <Checkbox size="sm" checked={same || selected.has(day)} muted={same} disabled={same} onChange={(checked) => toggle(day, checked)} />
                <span className={`flex-1 text-[13px] font-medium ${same ? "text-[#8a8a96]" : "text-[#353241]"}`}>{WEEKDAY_NAMES[day].long}</span>
                {same ? (
                  <span className="text-[11px] font-medium text-[#8a8a96]">Same hours</span>
                ) : !hours[day].enabled ? (
                  <span className="text-[11px] font-medium text-[#8a8a96]">Turns it on</span>
                ) : null}
              </label>
            </li>
          );
        })}
      </ul>

      <p className="text-[11px] text-[#8a8a96]">Replaces the hours on the days you pick.</p>
      <div className="flex justify-end gap-2">
        <Button variant="secondary" size="sm" onClick={onCancel}>Cancel</Button>
        <Button size="sm" disabled={picked.length === 0} onClick={() => onCopy(picked)}>
          {picked.length === 1 ? `Copy to ${WEEKDAY_NAMES[picked[0]].long}` : `Copy to ${picked.length} days`}
        </Button>
      </div>
    </div>
  );
}
