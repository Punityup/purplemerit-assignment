import type { Metadata } from "next";
import { AvailabilityEditor } from "@/components/bookings/availability/availability-editor";

export const metadata: Metadata = {
  title: "Creators.app | Availability",
  description: "Set when people can book you, and what your calls cost.",
};

export default function AvailabilityPage() {
  return <AvailabilityEditor />;
}
