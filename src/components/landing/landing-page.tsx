"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";
import { AuthFlow } from "@/components/auth/auth-flow";

const NAV_ITEMS = ["Nav 1", "Nav 2", "Nav 3", "Nav 4"] as const;

export function LandingPage() {
  const router = useRouter();
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isNavOpen, setIsNavOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  const openAuth = useCallback((event: MouseEvent<HTMLButtonElement>) => {
    setIsNavOpen(false);
    openerRef.current = event.currentTarget;
    setIsAuthOpen(true);
  }, []);

  const closeAuth = useCallback(() => setIsAuthOpen(false), []);

  /**
   * Logging in or finishing onboarding opens the dashboard, which starts on Bookings. The modal stays open while the
   * dashboard loads: navigation keeps this page on screen until the next one is ready, so closing the modal first
   * would flash the landing page on a slow connection.
   */
  const completeAuth = useCallback(() => router.push("/bookings"), [router]);

  // Fetch the dashboard while the creator signs in, so it opens straight away afterwards.
  useEffect(() => {
    if (isAuthOpen) router.prefetch("/bookings");
  }, [isAuthOpen, router]);

  useEffect(() => {
    if (!isNavOpen) return;

    function handleMenuKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsNavOpen(false);
        menuButtonRef.current?.focus();
      }
    }

    document.addEventListener("keydown", handleMenuKeyDown);
    return () => document.removeEventListener("keydown", handleMenuKeyDown);
  }, [isNavOpen]);

  useEffect(() => {
    if (!isAuthOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // AuthFlow focuses the step heading on open (child effects run first); only fall back to the dialog itself.
    if (!dialogRef.current?.contains(document.activeElement)) dialogRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        // A dialog inside the modal (e.g. photo crop) handles its own Escape and marks it with preventDefault.
        if (event.defaultPrevented) return;
        event.preventDefault();
        closeAuth();
        return;
      }

      if (event.key !== "Tab" || !dialogRef.current) return;
      // Skip hidden controls and those under an `inert` panel (a photo dialog is open on top of it).
      const controls = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not(:disabled), input:not(:disabled):not([type="hidden"]), textarea:not(:disabled), select:not(:disabled), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((control) => control.getClientRects().length > 0 && !control.closest("[inert]"));
      if (controls.length === 0) {
        event.preventDefault();
        dialogRef.current.focus();
        return;
      }

      const first = controls[0];
      const last = controls[controls.length - 1];
      // Focus can sit on the dialog or a programmatically focused heading (tabIndex -1), which are not in `controls`.
      if (!controls.includes(document.activeElement as HTMLElement)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      openerRef.current?.focus();
    };
  }, [closeAuth, isAuthOpen]);

  return (
    <main className="landing-page">
      <header className="landing-header">
        <div className="landing-logo-placeholder" role="img" aria-label="Logo placeholder">
          <span className="sr-only">Logo</span>
        </div>
        <nav aria-label="Main navigation" className="landing-nav landing-nav-desktop">
          {NAV_ITEMS.map((item) => (
            <a key={item} href="#hero">{item}</a>
          ))}
        </nav>
        <div className="landing-header-actions">
          <button type="button" className="landing-sign-in" onClick={openAuth}>
            Sign In
          </button>
          <button type="button" className="landing-auth-button" onClick={openAuth}>
            Join as a Creator
          </button>
          <button
            ref={menuButtonRef}
            type="button"
            className="landing-menu-toggle"
            aria-label={isNavOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={isNavOpen}
            aria-controls="mobile-navigation"
            onClick={() => setIsNavOpen((open) => !open)}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
              {isNavOpen ? (
                <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              ) : (
                <path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
        <nav id="mobile-navigation" aria-label="Mobile navigation" className="landing-mobile-nav" hidden={!isNavOpen}>
          {NAV_ITEMS.map((item) => (
            <a key={item} href="#hero" onClick={() => setIsNavOpen(false)}>{item}</a>
          ))}
          <button
            type="button"
            className="landing-mobile-sign-in"
            onClick={(event) => {
              setIsNavOpen(false);
              openAuth(event);
            }}
          >
            Sign In
          </button>
        </nav>
      </header>

      <section id="hero" className="landing-hero" aria-labelledby="landing-heading">
        <p className="landing-eyebrow">PLACEHOLDER EYEBROW TEXT</p>
        <h1 id="landing-heading">Lo-Fi Dummy Headline Goes Here</h1>
        <p className="landing-description">
          Placeholder supporting copy for the dummy landing page. This text stands in for real messaging until content is finalized.
        </p>
        <div className="landing-hero-actions">
          <button type="button" className="landing-primary-button" onClick={openAuth}>Get Started</button>
          <a href="#landing-image" className="landing-secondary-button">Learn More</a>
        </div>
        <div id="landing-image" className="landing-image-placeholder" role="img" aria-label="Large image placeholder">
          <span>IMAGE PLACEHOLDER</span>
        </div>
      </section>

      <div
        className="auth-entry-backdrop"
        hidden={!isAuthOpen}
        onMouseDown={(event) => {
          if (event.target !== event.currentTarget) return;
          // Stop the browser's mousedown focus change from overriding focus restoration to the opener.
          event.preventDefault();
          closeAuth();
        }}
      >
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label="Sign in or sign up"
          tabIndex={-1}
          className="auth-entry-dialog"
        >
          <AuthFlow isActive={isAuthOpen} onComplete={completeAuth} />
        </div>
      </div>
    </main>
  );
}
