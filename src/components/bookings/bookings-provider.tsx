"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Toast, type ToastAction, type ToastMessage } from "@/components/ui/toast";
import type { AvailabilitySettings } from "@/lib/bookings/availability";
import { DEMO_AVAILABILITY } from "@/lib/bookings/demo-data";

interface BookingsState {
  /** What is saved; the editor keeps its own draft until "Save availability". */
  availability: AvailabilitySettings;
  saveAvailability: (settings: AvailabilitySettings) => void;
  /** False until availability is saved once: /bookings shows the first-time intro (C0) until then, the calls after. */
  isSetUp: boolean;
  /** Shows a confirmation toast. It stays up across dashboard pages, e.g. after "Save and leave". */
  notify: (message: string, action?: ToastAction) => void;
}

const BookingsContext = createContext<BookingsState | null>(null);

/**
 * Holds the creator's saved booking settings. It lives in the dashboard layout, which stays mounted between pages, so
 * saved changes survive navigation. With no backend they reset on a full reload.
 */
export function BookingsProvider({ children }: { children: ReactNode }) {
  const [availability, setAvailability] = useState<AvailabilitySettings>(DEMO_AVAILABILITY);
  const [isSetUp, setIsSetUp] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastCount = useRef(0);

  const saveAvailability = useCallback((settings: AvailabilitySettings) => {
    setAvailability(settings);
    setIsSetUp(true);
  }, []);

  const notify = useCallback((message: string, action?: ToastAction) => {
    toastCount.current += 1;
    setToast({ id: toastCount.current, message, action });
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  const value = useMemo(() => ({ availability, saveAvailability, isSetUp, notify }), [availability, saveAvailability, isSetUp, notify]);

  return (
    <BookingsContext.Provider value={value}>
      {children}
      <Toast toast={toast} onDismiss={dismissToast} />
    </BookingsContext.Provider>
  );
}

export function useBookings(): BookingsState {
  const context = useContext(BookingsContext);
  if (!context) throw new Error("useBookings must be used inside BookingsProvider");
  return context;
}
