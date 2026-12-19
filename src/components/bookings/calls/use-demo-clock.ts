"use client";

import { useSyncExternalStore } from "react";
import { parseClockParam } from "@/lib/bookings/calls";
import { DEMO_CLOCK_START } from "@/lib/bookings/demo-data";
import type { Minutes } from "@/lib/bookings/time";

/**
 * The demo clock: minutes after midnight on DEMO_TODAY. It starts at 1:45 PM, or at "?at=HH:MM" when the first
 * dashboard page loads with one, and then runs in real time, so the join window (C48), the live call (C50) and the
 * reminders (C51, C51b) arrive on their own. One clock is shared by every component and lasts until a full reload.
 */

const TICK_MS = 1000;

let origin: { minutes: Minutes; at: number } | null = null;
let current: Minutes | null = null;
const listeners = new Set<() => void>();
let timer: number | undefined;

function readClock(): Minutes {
  origin ??= {
    minutes: parseClockParam(new URLSearchParams(window.location.search).get("at")) ?? DEMO_CLOCK_START,
    at: Date.now(),
  };
  return origin.minutes + Math.floor((Date.now() - origin.at) / 60_000);
}

function tick() {
  const next = readClock();
  if (next === current) return;
  current = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) timer = window.setInterval(tick, TICK_MS);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.clearInterval(timer);
  };
}

function getSnapshot(): Minutes {
  current ??= readClock();
  return current;
}

/** The server cannot see "?at=", so it renders the default time; the browser corrects it after hydration. */
function getServerSnapshot(): Minutes {
  return DEMO_CLOCK_START;
}

export function useDemoClock(): Minutes {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
