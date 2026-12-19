import { Manrope } from "next/font/google";
import { BookingsProvider } from "@/components/bookings/bookings-provider";
import { CallNotifications } from "@/components/bookings/calls/call-notifications";
import { CallsProvider } from "@/components/bookings/calls/calls-provider";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

// Manrope is used only for the sidebar avatars (Figma "Avatars"); the dashboard text stays on Geist.
const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["500", "600"],
});

/**
 * Every dashboard page shares the booking state, so saved settings survive navigation and the call reminders
 * (Figma C51, C51b) can appear on any page.
 */
export default function DashboardLayout({ children }: LayoutProps<"/">) {
  return (
    <div className={`${manrope.variable} flex flex-1 flex-col`}>
      <BookingsProvider>
        <CallsProvider>
          <DashboardShell>{children}</DashboardShell>
          <CallNotifications />
        </CallsProvider>
      </BookingsProvider>
    </div>
  );
}
