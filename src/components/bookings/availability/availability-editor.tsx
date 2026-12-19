"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { AVAILABILITY_PANEL_ID, AVAILABILITY_TAB_ID, AvailabilityTabs } from "@/components/bookings/availability/availability-tabs";
import { BarterCard } from "@/components/bookings/availability/barter-card";
import { BookingRulesCard } from "@/components/bookings/availability/booking-rules-card";
import { FloatingBookingLink } from "@/components/bookings/availability/floating-booking-link";
import { UnavailableDaysCard } from "@/components/bookings/availability/unavailable-days-card";
import { UnsavedChangesModal } from "@/components/bookings/availability/unsaved-changes-modal";
import { useAvailabilityDraft } from "@/components/bookings/availability/use-availability-draft";
import { WeeklyHoursCard } from "@/components/bookings/availability/weekly-hours-card";
import { Button } from "@/components/bookings/bookings-ui";
import { GuardedLink, type NavigationGuard, useNavigationGuard } from "@/components/dashboard/navigation-guard";
import { TIMEZONE_OPTIONS } from "@/lib/bookings/availability";

/** What the unsaved-changes modal is holding back: leaving for `href`, or switching to the Pricing tab. */
type PendingAction = { reason: "leave"; href: string } | { reason: "tab" };

/**
 * Figma C5 "Availability" and its states: adding hours (C25), copying hours (C26, C26b), unavailable days (C27),
 * saving (C40, C40b) and unsaved changes when leaving or switching tabs (C41, C42).
 */
export function AvailabilityEditor() {
  const router = useRouter();
  const { draft, updateDraft, changes, isDirty, saving, save, discard } = useAvailabilityDraft();
  const [pending, setPending] = useState<PendingAction | null>(null);

  const holdNavigation = useCallback<NavigationGuard>((href) => {
    setPending({ reason: "leave", href });
    return false;
  }, []);
  useNavigationGuard(isDirty ? holdNavigation : null);

  // Reloading or closing the tab gets the browser's own "leave site?" prompt while changes are unsaved.
  useEffect(() => {
    if (!isDirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);

  function handleDiscard() {
    if (!pending) return;
    setPending(null);
    if (pending.reason === "leave") router.push(pending.href);
    else discard();
  }

  async function handleSave() {
    if (!pending) return;
    setPending(null);
    await save();
    if (pending.reason === "leave") router.push(pending.href);
  }

  return (
    <div className="flex flex-col gap-6 px-5 pb-28 pt-7 sm:px-10">
      <GuardedLink href="/bookings" className="flex items-center gap-1.5 self-start text-[13px] font-medium leading-normal text-[#5f5f69] hover:text-[#18171d]">
        <Image src="/images/bookings/icon-arrow-left.svg" alt="" width={14} height={14} />
        Bookings
      </GuardedLink>

      <header className="flex flex-wrap items-center gap-3">
        <div className="flex min-w-[240px] flex-1 flex-col gap-1.5 leading-normal">
          <h1 className="text-2xl font-semibold text-[#18171d]">Availability</h1>
          <p className="text-sm text-[#5f5f69]">Set when people can book you, and what your calls cost.</p>
        </div>
        <TimezoneSelect value={draft.timezone} onChange={(timezone) => updateDraft((current) => ({ ...current, timezone }))} />
        <Button busy={saving} disabled={!isDirty && !saving} onClick={() => void save()}>
          {saving ? "Saving…" : "Save availability"}
        </Button>
      </header>

      <AvailabilityTabs onPricing={() => isDirty && setPending({ reason: "tab" })} />

      <div id={AVAILABILITY_PANEL_ID} role="tabpanel" aria-labelledby={AVAILABILITY_TAB_ID} className="flex flex-col gap-6 xl:flex-row xl:items-start">
        <div className="min-w-0 flex-1">
          <WeeklyHoursCard hours={draft.weeklyHours} onChange={(weeklyHours) => updateDraft((current) => ({ ...current, weeklyHours }))} />
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:flex xl:w-[360px] xl:shrink-0 xl:flex-col">
          <UnavailableDaysCard periods={draft.unavailable} onChange={(unavailable) => updateDraft((current) => ({ ...current, unavailable }))} />
          <BookingRulesCard rules={draft.rules} onChange={(rules) => updateDraft((current) => ({ ...current, rules }))} />
          <BarterCard />
        </div>
      </div>

      <FloatingBookingLink />

      {pending ? (
        <UnsavedChangesModal
          reason={pending.reason}
          changes={changes}
          onDiscard={handleDiscard}
          onSave={() => void handleSave()}
          onStay={() => setPending(null)}
        />
      ) : null}
    </div>
  );
}

interface TimezoneSelectProps {
  value: string;
  onChange: (timezone: string) => void;
}

/** Figma "Timezone" pill on a native <select>. */
function TimezoneSelect({ value, onChange }: TimezoneSelectProps) {
  return (
    <label className="relative flex items-center">
      <span className="sr-only">Time zone</span>
      <Image src="/images/bookings/icon-globe.svg" alt="" width={14} height={14} className="pointer-events-none absolute left-[15px]" />
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="cursor-pointer appearance-none rounded-[10px] border border-[#e2e0e6] bg-white py-2.5 pl-[37px] pr-[35px] text-[13px] font-medium leading-normal text-[#353241] hover:border-[#d8d5cf]"
      >
        {TIMEZONE_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
      <Image src="/images/bookings/icon-caret-down-12.svg" alt="" width={12} height={12} className="pointer-events-none absolute right-[15px]" />
    </label>
  );
}
