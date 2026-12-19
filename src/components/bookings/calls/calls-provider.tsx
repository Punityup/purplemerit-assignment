"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { useBookings } from "@/components/bookings/bookings-provider";
import { type Call, type CallRequest, firstName, formatPrice, sortCalls } from "@/lib/bookings/calls";
import { DEMO_CALL_REQUESTS, DEMO_UPCOMING_CALLS } from "@/lib/bookings/demo-data";

interface CallsState {
  /** Requests waiting for an answer, in the order they arrived. */
  requests: readonly CallRequest[];
  /** Booked calls, soonest first. Calls that are over are left for the page to hide. */
  upcoming: readonly Call[];
  accept: (id: string) => void;
  /** Declines a request and offers "Undo" in the toast (Figma C32). */
  decline: (id: string) => void;
  /** "Cancel all upcoming calls" (Figma C49): takes effect at once. */
  cancelAllUpcoming: () => void;
}

const CallsContext = createContext<CallsState | null>(null);

/** Copies the booked call out of a request, leaving the request-only details behind. */
function toCall({ id, name, date, start, length, kind, price }: CallRequest): Call {
  return { id, name, date, start, length, kind, price };
}

/**
 * Call requests and booked calls. It sits in the dashboard layout so the call reminders (C51, C51b) can show on any
 * page. Like the rest of the demo, changes reset on a full reload.
 */
export function CallsProvider({ children }: { children: ReactNode }) {
  const { notify } = useBookings();
  const [requests, setRequests] = useState<readonly CallRequest[]>(DEMO_CALL_REQUESTS);
  const [upcoming, setUpcoming] = useState<readonly Call[]>(() => sortCalls(DEMO_UPCOMING_CALLS));

  const accept = useCallback(
    (id: string) => {
      const request = requests.find((item) => item.id === id);
      if (!request) return;
      setRequests((list) => list.filter((item) => item.id !== id));
      setUpcoming((list) => sortCalls([...list, toCall(request)]));
    },
    [requests],
  );

  const decline = useCallback(
    (id: string) => {
      const index = requests.findIndex((item) => item.id === id);
      if (index < 0) return;
      const request = requests[index];
      setRequests((list) => list.filter((item) => item.id !== id));
      notify(`Request declined · ${firstName(request.name)} is refunded ${formatPrice(request.price)}`, {
        label: "Undo",
        // Puts the request back where it was.
        onAction: () =>
          setRequests((list) => (list.some((item) => item.id === id) ? list : [...list.slice(0, index), request, ...list.slice(index)])),
      });
    },
    [notify, requests],
  );

  const cancelAllUpcoming = useCallback(() => setUpcoming([]), []);

  const value = useMemo(
    () => ({ requests, upcoming, accept, decline, cancelAllUpcoming }),
    [requests, upcoming, accept, decline, cancelAllUpcoming],
  );

  return <CallsContext.Provider value={value}>{children}</CallsContext.Provider>;
}

export function useCalls(): CallsState {
  const context = useContext(CallsContext);
  if (!context) throw new Error("useCalls must be used inside CallsProvider");
  return context;
}
