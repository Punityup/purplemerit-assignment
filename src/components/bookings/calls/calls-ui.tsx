import Image from "next/image";
import type { ReactNode } from "react";
import { type CallKind, initial } from "@/lib/bookings/calls";

const AVATAR_SIZES = {
  /** Request cards and upcoming rows. */
  sm: "size-6 text-[13px] bg-[#f5f6f9] text-[#353241]",
  /** Call reminders (C51). */
  md: "size-10 text-[15px] bg-[#f5f6f9] text-[#353241]",
  /** The dark "Next call" card. */
  dark: "size-10 text-[15px] bg-[#2e2d34] text-white",
  /** Request details panel (C23). */
  lg: "size-[52px] text-xl bg-[#f5f6f9] text-[#353241]",
} as const;

/** Round initial beside a name; decorative because the name is always shown next to it. */
export function Avatar({ name, size = "sm" }: { name: string; size?: keyof typeof AVATAR_SIZES }) {
  return (
    <span aria-hidden="true" className={`flex shrink-0 items-center justify-center rounded-full font-semibold leading-normal ${AVATAR_SIZES[size]}`}>
      {initial(name)}
    </span>
  );
}

/** Video camera or phone icons, in the sizes and colours the design uses them. */
type KindIconSize = 12 | 13 | 15;

const icon = (name: string, size: number) => ({ src: `/images/calls/${name}.svg`, size });

const KIND_ICONS: Record<CallKind, Record<KindIconSize, { src: string; size: number }>> = {
  Video: { 12: icon("icon-video-12", 12), 13: icon("icon-video-13", 13), 15: icon("icon-video-15", 15) },
  // The design shows no voice call in the details panel, so the 12px phone in the same colour stands in there.
  Voice: { 12: icon("icon-phone-12", 12), 13: icon("icon-phone-13", 13), 15: icon("icon-phone-12", 12) },
};

export function CallKindIcon({ kind, size }: { kind: CallKind; size: KindIconSize }) {
  const { src, size: rendered } = KIND_ICONS[kind][size];
  return <Image src={src} alt="" width={rendered} height={rendered} className="shrink-0" />;
}

/** Grey pill with a count beside a section label. */
function CountBadge({ count }: { count: number }) {
  return <span className="rounded-full bg-[#f5f6f9] px-[7px] py-0.5 text-[11px] font-semibold leading-normal text-[#18171d]">{count}</span>;
}

interface SectionHeadingProps {
  id: string;
  label: string;
  count: number;
}

/** "NEEDS YOUR RESPONSE 2" / "UPCOMING 3". Takes focus after a card leaves, so keyboard users keep their place. */
export function SectionHeading({ id, label, count }: SectionHeadingProps) {
  return (
    <h2 id={id} tabIndex={-1} className="flex items-center gap-2 outline-none">
      <span className="text-[11px] font-semibold uppercase leading-normal tracking-[0.6px] text-[#5f5f69]">{label}</span>
      <CountBadge count={count} />
    </h2>
  );
}

/** "Respond in 22h": amber pill with a clock. */
export function RespondChip({ hours }: { hours: number }) {
  return (
    <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-[#fff4e5] px-2.5 py-1 text-[11px] font-medium leading-normal text-[#b06810]">
      <Image src="/images/calls/icon-clock-amber-11.svg" alt="" width={11} height={11} />
      Respond in {hours}h
    </span>
  );
}

/** Small grey pill, as "First-time booking" in the details panel. */
export function TagChip({ children }: { children: ReactNode }) {
  return <span className="rounded-full bg-[#f5f6f9] px-2.5 py-1 text-[11px] font-medium leading-normal text-[#353241]">{children}</span>;
}

/** Text link with a caret, as "Past calls" and "View details". */
export function CaretLabel({ children, tone = "muted" }: { children: ReactNode; tone?: "muted" | "dark" }) {
  return (
    <>
      {children}
      <Image src={tone === "dark" ? "/images/calls/icon-caret-right-12-dark.svg" : "/images/calls/icon-caret-right-12.svg"} alt="" width={12} height={12} />
    </>
  );
}
