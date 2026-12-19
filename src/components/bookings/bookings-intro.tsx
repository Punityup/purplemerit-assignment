import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

const AVAILABILITY_HREF = "/bookings/availability";

/** Decorative preview of what a booking request looks like; hidden from screen readers. */
function HeroVisual() {
  return (
    <div aria-hidden="true" className="relative hidden h-[300px] w-[360px] shrink-0 xl:block">
      <Image src="/images/bookings/hero-ring-lg.svg" alt="" width={420} height={420} className="absolute left-5 top-[-60px] max-w-none" />
      <Image src="/images/bookings/hero-ring-md.svg" alt="" width={300} height={300} className="absolute left-20 top-0 max-w-none" />
      <Image src="/images/bookings/hero-ring-sm.svg" alt="" width={180} height={180} className="absolute left-[140px] top-[60px] max-w-none" />
      <div className="absolute left-[37px] top-[76px] flex w-[260px] rotate-3 flex-col gap-2.5 rounded-[14px] bg-white p-4 shadow-[0_8px_12px_#00000040]">
        <div className="flex items-center gap-2">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-xl bg-[#f5f6f9] text-[9px] font-semibold text-[#353241]">P</span>
          <span className="flex min-w-0 flex-1 flex-col gap-px leading-normal">
            <span className="text-[13px] font-semibold text-[#18171d]">Priya Sharma</span>
            <span className="text-[11px] text-[#5f5f69]">Video · 30 min · Thu 4:00 PM</span>
          </span>
          <span className="text-[13px] font-semibold text-[#18171d]">₹1,500</span>
        </div>
        <div className="flex gap-1.5 text-[13px] font-semibold">
          <span className="flex flex-1 justify-center rounded-[10px] border border-[#e2e0e6] px-3.5 py-2 text-[#18171d]">Decline</span>
          <span className="flex flex-1 justify-center rounded-[10px] bg-[#18171d] px-3.5 py-2 text-white">Accept</span>
        </div>
      </div>
      <span className="absolute left-[150px] top-[210px] flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#18171d] shadow-[0_8px_12px_#00000033]">
        <Image src="/images/bookings/icon-handshake-sm.svg" alt="" width={12} height={12} />
        Nike wants a collab call
      </span>
    </div>
  );
}

interface StepProps {
  number: number;
  title: string;
  description: string;
  optional?: boolean;
  /** Draws the divider from the previous step: above it when stacked, to its left side by side. */
  divided?: boolean;
  children?: ReactNode;
}

function Step({ number, title, description, optional = false, divided = false, children }: StepProps) {
  return (
    <li className={`flex flex-1 flex-col items-start gap-2.5 px-7 pb-7 pt-6 ${divided ? "border-t border-[#e2e0e6] md:border-l md:border-t-0" : ""}`}>
      <span className="flex size-[30px] items-center justify-center rounded-lg bg-[#f5f6f9] text-[13px] font-semibold text-[#353241]">{number}</span>
      <span className="flex flex-wrap items-center gap-2">
        <h3 className="text-[17px] font-semibold leading-normal text-[#18171d]">{title}</h3>
        {optional ? <span className="rounded-full bg-[#f5f6f9] px-2.5 py-1 text-[11px] font-medium text-[#353241]">Optional</span> : null}
      </span>
      <p className="text-sm leading-[21px] text-[#5f5f69]">{description}</p>
      {children ? <div className="pt-1">{children}</div> : null}
    </li>
  );
}

// Figma C0 (alt) "Bookings: First-time intro (Hero + Get started)".
export function BookingsIntro() {
  return (
    <div className="flex flex-col gap-5 px-5 pb-12 pt-8 sm:px-10 sm:pt-10">
      <header className="flex flex-col gap-1 leading-normal">
        <h1 className="text-[28px] font-semibold text-[#18171d]">Bookings</h1>
        <p className="text-sm text-[#5f5f69]">Get booked for 1:1 calls by fans and brands.</p>
      </header>

      <section aria-labelledby="bookings-hero-title" className="flex items-center gap-10 overflow-hidden rounded-3xl bg-[#18171d] px-6 py-10 sm:px-14 sm:py-[52px]">
        <div className="flex min-w-0 flex-1 flex-col items-start gap-[18px]">
          <p className="text-xs font-semibold tracking-[2px] text-[#aaa8b4]">BOOKINGS · 1:1 CALLS</p>
          <h2 id="bookings-hero-title" className="text-[28px] font-semibold leading-[1.2] text-white sm:text-[38px] sm:leading-[46px]">
            Get paid for your time,<br /> and let brands come to you
          </h2>
          <p className="max-w-[520px] text-base leading-[25px] text-[#c8c7d0]">
            Fans book paid video or voice calls with you. Brands book calls to talk collabs. You set the hours and prices — and approve every request.
          </p>
          <Link href={AVAILABILITY_HREF} className="flex items-center gap-2 rounded-xl bg-white px-[22px] py-3.5 text-[15px] font-semibold text-[#18171d] hover:bg-[#f5f6f9]">
            Set up bookings
            <Image src="/images/bookings/icon-arrow-up-right.svg" alt="" width={16} height={16} />
          </Link>
          <p className="text-[13px] text-[#9695a0]">Takes about 3 minutes. Nothing goes live until you share your link.</p>
        </div>
        <HeroVisual />
      </section>

      <section aria-labelledby="get-started-title" className="overflow-hidden rounded-[20px] border border-[#e2e0e6]">
        <div className="flex flex-wrap items-center gap-2.5 border-b border-[#e2e0e6] px-7 py-[18px]">
          <h2 id="get-started-title" className="flex-1 text-xs font-semibold tracking-[1.6px] text-[#5f5f69]">GET STARTED · 2 STEPS + 2 s OPTIONAL</h2>
          <span aria-hidden="true" className="flex gap-1">
            <span className="h-1 w-7 rounded-sm bg-[#e2e0e6]" />
            <span className="h-1 w-7 rounded-sm bg-[#e2e0e6]" />
          </span>
          <p className="text-xs font-medium text-[#5f5f69]">0 of 2 done</p>
        </div>
        <ol className="flex flex-col md:flex-row">
          <Step number={1} title="Set your hours & prices" description="Pick when people can book you and what each call costs — all on one page.">
            <Link href={AVAILABILITY_HREF} className="flex items-center gap-2 rounded-[10px] bg-[#18171d] px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-[#353241]">
              <Image src="/images/bookings/icon-calendar-sm.svg" alt="" width={14} height={14} />
              Set hours &amp; prices
            </Link>
          </Step>
          <Step number={2} title="Let AI take brand calls" description="Your AI agent talks in your voice, finds out budget and timeline, and sends you a summary." optional divided />
        </ol>
      </section>
    </div>
  );
}
