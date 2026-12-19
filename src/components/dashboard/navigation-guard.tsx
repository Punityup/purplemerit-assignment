"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, useRef } from "react";
import type { ComponentProps, MouseEvent, ReactNode, RefObject } from "react";

/** Return true to let the navigation happen; return false to stop it (the guard then decides what to do). */
export type NavigationGuard = (href: string) => boolean;

const GuardContext = createContext<RefObject<NavigationGuard | null> | null>(null);

/** Lets a page with unsaved changes stop in-app navigation from links rendered anywhere in the dashboard. */
export function NavigationGuardProvider({ children }: { children: ReactNode }) {
  const guardRef = useRef<NavigationGuard | null>(null);
  return <GuardContext.Provider value={guardRef}>{children}</GuardContext.Provider>;
}

/** Registers `guard` while the calling component is mounted; pass null when there is nothing to protect. */
export function useNavigationGuard(guard: NavigationGuard | null) {
  const guardRef = useContext(GuardContext);

  useEffect(() => {
    if (!guardRef) return;
    guardRef.current = guard;
    return () => {
      if (guardRef.current === guard) guardRef.current = null;
    };
  }, [guard, guardRef]);
}

function opensElsewhere(event: MouseEvent<HTMLAnchorElement>): boolean {
  return event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
}

/** Next.js Link that asks the active guard first. Opening in a new tab is never stopped. */
export function GuardedLink({ href, onClick, ...props }: ComponentProps<typeof Link> & { href: string }) {
  const guardRef = useContext(GuardContext);

  return (
    <Link
      href={href}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented || opensElsewhere(event)) return;
        if (guardRef?.current && !guardRef.current(href)) event.preventDefault();
      }}
      {...props}
    />
  );
}
