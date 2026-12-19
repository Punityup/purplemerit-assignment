"use client";

import type { ReactNode } from "react";
import { useBookings } from "@/components/bookings/bookings-provider";

interface BookingsHomeProps {
  /** First-time intro (Figma C0), until availability is saved once. */
  intro: ReactNode;
  /** Calls landing (Figma C1), from then on. */
  calls: ReactNode;
}

/** Picks what /bookings shows. Both views come from the server page, so the intro stays a Server Component. */
export function BookingsHome({ intro, calls }: BookingsHomeProps) {
  const { isSetUp } = useBookings();
  return isSetUp ? calls : intro;
}
