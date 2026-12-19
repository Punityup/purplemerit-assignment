"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { NavigationGuardProvider } from "@/components/dashboard/navigation-guard";
import { Sidebar } from "@/components/dashboard/sidebar";
import { useScrollLock } from "@/components/ui/use-scroll-lock";

/**
 * Dashboard frame: the fixed 266px sidebar beside the page on wide screens (as in Figma). Below 1024px, where the
 * design has no layout, a top bar opens the same sidebar as a drawer.
 */
export function DashboardShell({ children }: { children: ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerRef = useRef<HTMLDialogElement>(null);
  useScrollLock(drawerOpen);

  useEffect(() => {
    const drawer = drawerRef.current;
    if (!drawer) return;
    if (drawerOpen && !drawer.open) drawer.showModal();
    if (!drawerOpen && drawer.open) drawer.close();
  }, [drawerOpen]);

  // The drawer is hidden from 1024px up; close it there so it cannot keep the page inert.
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = () => {
      if (desktop.matches) setDrawerOpen(false);
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  return (
    <NavigationGuardProvider>
      <div className="flex min-h-dvh bg-white">
        <aside className="sticky top-0 hidden h-dvh w-[266px] shrink-0 lg:block">
          <Sidebar />
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex items-center justify-between border-b border-[#e2e0e6] bg-[#f5f6f9] px-4 py-3 lg:hidden">
            <span className="flex items-center gap-2 text-base font-semibold text-[#353241]">
              <span aria-hidden="true" className="size-6 rounded-md bg-[#18171d]" />
              Creators.app
            </span>
            <button
              type="button"
              aria-label="Open navigation"
              aria-expanded={drawerOpen}
              onClick={() => setDrawerOpen(true)}
              className="grid size-11 place-items-center rounded-lg text-[#353241]"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-6">
                <path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </button>
          </header>
          <main className="flex flex-1 flex-col">{children}</main>
        </div>
      </div>

      <dialog
        ref={drawerRef}
        aria-label="Navigation"
        onCancel={(event) => {
          event.preventDefault();
          setDrawerOpen(false);
        }}
        // Clicking the scrim (the dialog itself) or following a link inside closes the drawer.
        onClick={(event) => {
          if (event.target === event.currentTarget || (event.target instanceof Element && event.target.closest("a[href]"))) setDrawerOpen(false);
        }}
        className="m-0 h-dvh max-h-none w-[266px] max-w-[85vw] border-0 bg-transparent p-0 backdrop:bg-[#18171d73] lg:hidden"
      >
        <Sidebar />
      </dialog>
    </NavigationGuardProvider>
  );
}
