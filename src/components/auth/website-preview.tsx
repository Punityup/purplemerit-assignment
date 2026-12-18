"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { dmSans, figtree, urbanist } from "@/components/auth/website-fonts";

// Figma 3g — "Your Website (Preview + Customize)" (1:1909).
// The creator site inside the browser frame is Figma's 1440px home page drawn at 791px (≈0.549 scale),
// so its sizes below are the exact fractional values from the design.

type ThemeColor = "purple" | "charcoal" | "orange" | "red";
type ThemeFont = "Geist" | "Figtree" | "DM Sans" | "Urbanist";

const THEME_COLORS: ReadonlyArray<{ name: ThemeColor; label: string }> = [
  { name: "purple", label: "Purple" },
  { name: "charcoal", label: "Charcoal" },
  { name: "orange", label: "Orange" },
  { name: "red", label: "Red" },
];

const THEME_FONTS: ReadonlyArray<{ name: ThemeFont; className: string }> = [
  { name: "Geist", className: "font-option-geist" },
  { name: "Figtree", className: "font-option-figtree" },
  { name: "DM Sans", className: "font-option-dm-sans" },
  { name: "Urbanist", className: "font-option-urbanist" },
];

const BENEFITS: ReadonlyArray<{ icon: string; text: string }> = [
  { icon: "/images/website/benefit-image.svg", text: "Post exclusive content for your subscribers" },
  { icon: "/images/website/benefit-credit-card.svg", text: "Sell memberships & one-off unlocks" },
  { icon: "/images/website/benefit-link.svg", text: "Replace every other bio link with this one" },
];

const BROWSER_WIDTH = 800;

/** Scales the fixed-size browser mock down to fit narrower screens. */
function useFitScale(maxWidth: number) {
  const slotRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const slot = slotRef.current;
    if (!slot) return;
    const observer = new ResizeObserver(([entry]) => {
      setScale(Math.min(1, entry.contentRect.width / maxWidth));
    });
    observer.observe(slot);
    return () => observer.disconnect();
  }, [maxWidth]);

  return { slotRef, scale };
}

interface CreatorProfile {
  name: string;
  username: string;
  photoUrl: string | null;
  photoZoom: number;
}

interface WebsitePreviewProps {
  firstName: string;
  lastName: string;
  username: string;
  photoUrl: string | null;
  photoZoom: number;
  /** Both actions end onboarding. Figma's next screen (Dashboard) is not built yet. */
  onFinish: () => void;
}

export function WebsitePreview({ firstName, lastName, username, photoUrl, photoZoom, onFinish }: WebsitePreviewProps) {
  const [color, setColor] = useState<ThemeColor>("purple");
  const [font, setFont] = useState<ThemeFont>("Geist");
  const { slotRef, scale } = useFitScale(BROWSER_WIDTH);
  const handle = username.trim() || "aanya";
  const profile: CreatorProfile = {
    name: `${firstName.trim()} ${lastName.trim()}`.trim() || "Maya Chen",
    username: handle,
    photoUrl,
    photoZoom,
  };

  return (
    <section
      className={`website-preview-screen ${figtree.variable} ${dmSans.variable} ${urbanist.variable}`}
      aria-labelledby="website-preview-heading"
    >
      <div className="website-preview-heading">
        <h1 id="website-preview-heading" data-auth-heading tabIndex={-1}>Here&apos;s your website</h1>
        <p>Preview and customize the look — you can always change this later.</p>
      </div>

      <div className="website-preview-grid">
        <div ref={slotRef} className="website-browser-slot">
          {/* zoom keeps the layout box in step with the visual scale (no empty space left behind). */}
          <div className="website-browser" style={{ zoom: scale }}>
            <div className="website-browser-bar">
              {[0, 1, 2].map((dot) => <Image key={dot} src="/images/website/browser-dot.svg" alt="" width={8} height={8} />)}
              <span className="website-url">creators.app/{handle}</span>
            </div>
            <div
              className="creator-site"
              data-color={color}
              data-font={font}
              role="region"
              aria-label="Website preview"
              tabIndex={0}
            >
              <CreatorSite profile={profile} />
            </div>
          </div>
        </div>

        <div className="website-side">
          <section className="website-customize-card" aria-labelledby="website-customize-title">
            <h2 id="website-customize-title">Make it yours</h2>
            <p>Pick a look for your site. You can change this anytime.</p>
            <h3 id="website-color-label">Color</h3>
            <div className="theme-color-options" role="group" aria-labelledby="website-color-label">
              {THEME_COLORS.map(({ name, label }) => (
                <button key={name} type="button" aria-pressed={color === name} onClick={() => setColor(name)} className={`theme-color theme-color-${name}`}>
                  <span className="theme-color-swatch" aria-hidden="true" />
                  {label}
                </button>
              ))}
            </div>
            <h3 id="website-font-label">Font</h3>
            <div className="theme-font-options" role="group" aria-labelledby="website-font-label">
              {THEME_FONTS.map(({ name, className }) => (
                <button key={name} type="button" aria-pressed={font === name} onClick={() => setFont(name)} className={`theme-font-option ${className}`}>
                  <span className="theme-font-sample" aria-hidden="true">Aa</span>
                  {name}
                </button>
              ))}
            </div>
          </section>

          <section className="website-benefits-card" aria-label="What your website can do">
            <ul>
              {BENEFITS.map(({ icon, text }) => (
                <li key={text}>
                  <Image src={icon} alt="" width={19} height={19} />
                  {text}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <div className="website-preview-actions">
        <button type="button" onClick={onFinish} className="website-action-primary">Complete Building the Website</button>
        <button type="button" onClick={onFinish} className="website-action-secondary">Skip to Dashboard</button>
      </div>
    </section>
  );
}

/* ---------------- Creator site (Figma 1:1922) ---------------- */

function CreatorSite({ profile }: { profile: CreatorProfile }) {
  return (
    <div className="cs-page">
      <header className="cs-header">
        <span className="cs-nav-home">Home</span>
        <span className="cs-nav-underline" />
        <span className="cs-nav-exclusive">Exclusive</span>
        <span className="cs-nav-login">Log In</span>
        <span className="cs-nav-join">Join</span>
        <span className="cs-nav-share"><Image src="/images/website/icon-paper-plane.svg" alt="" width={9} height={9} /></span>
      </header>

      <div className="cs-main">
        <ProfileColumn profile={profile} />
        <FeedColumn />
        <SideColumn />
      </div>

      <footer className="cs-footer">
        <div className="cs-footer-row">
          <Image src="/images/website/icon-lightning.svg" alt="" width={9} height={9} className="cs-footer-lightning" />
          <span className="cs-footer-powered">Powered by Creator-O</span>
          <Image src="/images/website/social-1.svg" alt="" width={11} height={11} className="cs-footer-social cs-footer-social-1" />
          <Image src="/images/website/social-2.svg" alt="" width={11} height={11} className="cs-footer-social cs-footer-social-2" />
          <Image src="/images/website/social-3.svg" alt="" width={11} height={11} className="cs-footer-social cs-footer-social-3" />
          <span className="cs-footer-subscribers">2.4K Subscribers</span>
        </div>
        <span className="cs-footer-rule" />
        <span className="cs-footer-copyright">© 2026 {profile.name} · creators.app/{profile.username}</span>
        <span className="cs-footer-create">Create your own website</span>
      </footer>
    </div>
  );
}

function ProfileColumn({ profile }: { profile: CreatorProfile }) {
  const highlights = ["Yoga", "Recipes", "Studio", "Q&A", "Travel", "Tips"];

  return (
    <div className="cs-col-profile">
      <div className="cs-profile-card">
        <div className="cs-hero">
          <Image src="/images/website/hero.jpg" alt="" fill sizes="211px" className="object-cover" />
          <span className="cs-hero-shade" />
        </div>
        <div className="cs-profile-info">
          <div className="cs-identity">
            <span className="cs-avatar">
              {profile.photoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element -- a local data URL chosen by the user
                <img src={profile.photoUrl} alt="" style={{ transform: `scale(${profile.photoZoom})` }} />
              ) : (
                <Image src="/images/website/avatar.jpg" alt="" fill sizes="60px" className="object-cover" />
              )}
            </span>
            <span className="cs-name-row">
              <span className="cs-name">{profile.name}</span>
              <span className="cs-seal"><Image src="/images/website/icon-seal-check.svg" alt="" width={9} height={9} /></span>
            </span>
          </div>
          <p className="cs-bio">
            Yoga teacher &amp; wellness coach · slow living advocate. Sharing what’s helping me build a life that feels good, one mindful step at a time{" "}
            <span className="cs-see-more">see more</span>
          </p>
          <div className="cs-profile-actions">
            <span className="cs-button cs-button-enquiry">Send Enquiry</span>
            <span className="cs-connect">
              Connect
              <span className="cs-caret"><Image src="/images/website/icon-caret-down.svg" alt="" width={9} height={9} /></span>
            </span>
          </div>
        </div>
      </div>

      <div className="cs-highlights">
        <span className="cs-highlights-title">Highlights</span>
        <div className="cs-highlight-row">
          {highlights.map((label) => (
            <span key={label} className="cs-highlight">
              <span className="cs-highlight-thumb" />
              {label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function ImageTile({ size, className = "" }: { size: "lg" | "sm"; className?: string }) {
  return (
    <span className={`cs-tile ${className}`}>
      {size === "lg"
        ? <Image src="/images/website/icon-image-lg.svg" alt="" width={13} height={13} className="cs-tile-icon-lg" />
        : <Image src="/images/website/icon-image-sm.svg" alt="" width={11} height={11} className="cs-tile-icon-sm" />}
    </span>
  );
}

function UnlockPill({ withIcon }: { withIcon: boolean }) {
  return (
    <span className="cs-unlock">
      {withIcon ? <Image src="/images/website/icon-lock-sm.svg" alt="" width={8} height={8} className="cs-unlock-icon" /> : null}
      Unlock · ₹99
    </span>
  );
}

const WAVEFORM = [
  3.296, 11.081, 15.205, 13.727, 7.344, 7.535, 13.829, 15.168, 10.925, 3.499, 11.235, 15.238, 13.623, 7.152, 7.725, 13.927, 15.129,
  10.766, 3.702, 11.387, 15.267, 13.516, 6.959, 7.913, 14.022, 15.086, 10.605, 3.905, 11.537, 15.293, 13.407, 6.765, 8.1, 14.114,
];

function FeedColumn() {
  return (
    <div className="cs-col-feed">
      <div className="cs-filters">
        <span className="cs-filter cs-filter-active">All</span>
        <span className="cs-filter">Members Only</span>
        <span className="cs-filter">Public</span>
      </div>
      <span className="cs-recent">Recent</span>

      {/* Carousel · public */}
      <article className="cs-post cs-post-carousel">
        <span className="cs-pinned">
          <span className="cs-pin"><Image src="/images/website/icon-push-pin.svg" alt="" width={9} height={9} /></span>
          Pinned
        </span>
        <span className="cs-time cs-time-after-pin">1h ago</span>
        <div className="cs-grid">
          <ImageTile size="lg" className="cs-tile-main" />
          <ImageTile size="sm" className="cs-tile-a" />
          <ImageTile size="sm" className="cs-tile-b" />
          <ImageTile size="sm" className="cs-tile-c" />
          <span className="cs-tile cs-tile-d">
            <Image src="/images/website/icon-image-sm.svg" alt="" width={11} height={11} className="cs-tile-icon-sm" />
            <span className="cs-tile-more">+3</span>
          </span>
        </div>
        <p className="cs-caption">Sunday market haul + what’s in my studio bag this week</p>
      </article>
      <span className="cs-divider" />

      {/* Text · public */}
      <article className="cs-post cs-post-text">
        <span className="cs-time">2h ago</span>
        <p className="cs-post-body">Three things I wish someone told me before my first year of teaching yoga: your body will not look like your students’ bodies, rest is a practice not a reward, and the...</p>
        <span className="cs-post-more">see more</span>
      </article>
      <span className="cs-divider" />

      {/* Photo · public (3 images) */}
      <article className="cs-post cs-post-photo">
        <span className="cs-time">5h ago</span>
        <div className="cs-grid cs-grid-three">
          <ImageTile size="lg" className="cs-tile-main" />
          <ImageTile size="lg" className="cs-tile-wide-top" />
          <ImageTile size="lg" className="cs-tile-wide-bottom" />
        </div>
        <p className="cs-caption">Studio shoot</p>
      </article>
      <span className="cs-divider" />

      {/* Video · portrait */}
      <article className="cs-post cs-post-reel">
        <span className="cs-time">18h ago</span>
        <div className="cs-reel">
          <Image src="/images/website/icon-video-camera.svg" alt="" width={14} height={14} className="cs-reel-camera" />
          <Image src="/images/website/play-circle.svg" alt="" width={29} height={29} className="cs-reel-play-circle" />
          <span className="cs-reel-play"><Image src="/images/website/icon-play.svg" alt="" width={9} height={9} /></span>
          <span className="cs-chip cs-reel-duration">0:48</span>
        </div>
        <p className="cs-caption">Quick tip: reset your breath before a hard set</p>
      </article>
      <span className="cs-divider" />

      {/* Text · new post */}
      <article className="cs-post cs-post-short">
        <span className="cs-post-row">
          <span className="cs-time-inline">20h ago</span>
          <span className="cs-badge cs-badge-new">New Post</span>
        </span>
        <p className="cs-post-body">“Zone 2 cardio this week — who’s in?”</p>
      </article>
      <span className="cs-divider" />

      {/* Video · landscape · pay-per-view */}
      <article className="cs-post cs-post-video">
        <span className="cs-post-row">
          <span className="cs-time-inline">2 days ago</span>
          <span className="cs-badge cs-badge-ppv">
            <Image src="/images/website/icon-lock-badge.svg" alt="" width={6} height={6} className="cs-badge-lock" />
            PPV
          </span>
        </span>
        <div className="cs-video">
          <Image src="/images/website/icon-video-camera-lg.svg" alt="" width={16} height={16} className="cs-video-camera" />
          <span className="cs-video-dim" />
          <Image src="/images/website/icon-lock-lg.svg" alt="" width={13} height={13} className="cs-video-lock" />
          <UnlockPill withIcon={false} />
          <span className="cs-chip cs-video-duration">0:32</span>
          <span className="cs-chip cs-video-ratio">16:9</span>
        </div>
        <p className="cs-caption">Full studio walkthrough + gear list (members bonus cut)</p>
      </article>
      <span className="cs-divider" />

      {/* Poll */}
      <article className="cs-post cs-post-poll">
        <span className="cs-time">2d ago</span>
        <span className="cs-poll-option cs-poll-first">
          <span className="cs-poll-fill cs-poll-fill-62" />
          <span className="cs-poll-label">HIIT</span>
          <span className="cs-poll-value">62%</span>
        </span>
        <span className="cs-poll-option cs-poll-second">
          <span className="cs-poll-fill cs-poll-fill-38" />
          <span className="cs-poll-label">Yoga Flow</span>
          <span className="cs-poll-value">38%</span>
        </span>
        <p className="cs-caption">Which workout style should I cover next week?</p>
      </article>
      <span className="cs-divider" />

      {/* Photo · members only (locked) */}
      <article className="cs-post cs-post-photo">
        <span className="cs-post-row">
          <span className="cs-time-inline">4 days ago</span>
          <span className="cs-badge cs-badge-members">Members</span>
        </span>
        <div className="cs-grid cs-grid-locked">
          <span className="cs-tile cs-tile-main">
            <Image src="/images/website/icon-image-lg.svg" alt="" width={13} height={13} className="cs-tile-icon-lg" />
            <span className="cs-tile-dim" />
            <UnlockPill withIcon />
          </span>
          {["cs-tile-a", "cs-tile-b", "cs-tile-c", "cs-tile-d"].map((position) => (
            <span key={position} className={`cs-tile ${position}`}>
              <Image src="/images/website/icon-image-sm.svg" alt="" width={11} height={11} className="cs-tile-icon-sm" />
              <span className="cs-tile-dim" />
            </span>
          ))}
        </div>
        <p className="cs-caption">Behind the scenes prepping for next month’s workshop</p>
      </article>
      <span className="cs-divider" />

      {/* Audio */}
      <article className="cs-post cs-post-audio">
        <span className="cs-time">4d ago</span>
        <div className="cs-audio">
          <Image src="/images/website/audio-circle.svg" alt="" width={21} height={21} className="cs-audio-circle" />
          <span className="cs-audio-play"><Image src="/images/website/icon-play-audio.svg" alt="" width={9} height={9} /></span>
          <span className="cs-waveform">
            {WAVEFORM.map((height, index) => <span key={index} className="cs-wave-bar" style={{ height }} />)}
          </span>
          <span className="cs-audio-duration">1:12</span>
        </div>
        <p className="cs-caption">Voice note: staying consistent when motivation dips</p>
      </article>
      <span className="cs-divider" />

      {/* Photo · public */}
      <article className="cs-post cs-post-flatlay">
        <span className="cs-time">6d ago</span>
        <div className="cs-flatlay">
          <Image src="/images/website/flatlay-base.jpg" alt="" fill sizes="302px" className="object-cover" />
          <Image src="/images/website/flatlay.jpg" alt="" width={2729} height={4094} sizes="302px" className="cs-flatlay-top" />
        </div>
        <p className="cs-caption">Morning routine flatlay</p>
      </article>
    </div>
  );
}

function SideColumn() {
  return (
    <div className="cs-col-side">
      <div className="cs-announcements">
        <div className="cs-event">
          <Image src="/images/website/event-circle.svg" alt="" width={121} height={121} className="cs-event-circle" />
          <span className="cs-event-tag">
            <Image src="/images/website/event-dot.svg" alt="" width={3} height={3} className="cs-event-dot" />
            UPCOMING EVENT
          </span>
          <p className="cs-event-title">Live Q&amp;A: Building a<br />Slow Morning Routine</p>
          <span className="cs-event-date">Sun, Aug 24 · 7:00 PM</span>
          <span className="cs-event-reminder">Set Reminder</span>
        </div>
        <Image src="/images/website/carousel-dots.svg" alt="" width={22} height={3} className="cs-carousel-dots" />
      </div>

      <div className="cs-subscriptions">
        <span className="cs-subscriptions-head">
          <span className="cs-subscriptions-title">Subscriptions</span>
          <span className="cs-view-all">View all ›</span>
        </span>
        <div className="cs-plan cs-plan-community">
          <span className="cs-plan-name">Community</span>
          <span className="cs-plan-price"><span className="cs-plan-amount">₹199</span><span className="cs-plan-period">/mo</span></span>
          <span className="cs-plan-detail">Community posts &amp; Lives</span>
          <span className="cs-button cs-plan-button">Subscribe</span>
        </div>
        <div className="cs-plan cs-plan-inner">
          <span className="cs-plan-name">Inner Circle</span>
          <span className="cs-plan-price"><span className="cs-plan-amount">₹599</span><span className="cs-plan-period">/mo</span></span>
          <span className="cs-plan-detail">Everything + 1:1 access</span>
          <span className="cs-button cs-plan-button">Subscribe</span>
        </div>
      </div>

      {/* Figma "Sticky Badge" (1:2442): it sits at the end of the page, below the first screen. */}
      <span className="cs-create-badge">
        <Image src="/images/website/icon-sparkle.svg" alt="" width={8} height={8} />
        Create your own website
      </span>
    </div>
  );
}
