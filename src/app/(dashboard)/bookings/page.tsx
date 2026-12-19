import type { Metadata } from "next";
import { BookingsHome } from "@/components/bookings/bookings-home";
import { BookingsIntro } from "@/components/bookings/bookings-intro";
import { CallsLanding } from "@/components/bookings/calls/calls-landing";

export const metadata: Metadata = {
  title: "Creators.app | Bookings",
  description: "Get booked for 1:1 calls by fans and brands.",
};

export default function BookingsPage() {
  return <BookingsHome intro={<BookingsIntro />} calls={<CallsLanding />} />;
}
