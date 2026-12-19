"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { GuardedLink } from "@/components/dashboard/navigation-guard";
import { DEMO_CREATOR } from "@/lib/bookings/demo-data";

interface NavItem {
  label: string;
  icon: string;
  /** Only sections that exist have a route; the rest are shown as in Figma but are not links yet. */
  href?: string;
  badge?: number;
}

interface NavGroup {
  title: string;
  items: readonly NavItem[];
}

const NAV_GROUPS: readonly NavGroup[] = [
  {
    title: "OVERVIEW",
    items: [
      { label: "Home", icon: "icon-house" },
      { label: "Bookings", icon: "icon-calendar", href: "/bookings" },
      { label: "Messages", icon: "icon-chat-circle-dots" },
      { label: "Analytics", icon: "icon-chart-bar" },
    ],
  },
  {
    title: "MAIN",
    items: [
      { label: "Brands & Work", icon: "icon-handshake", badge: 3 },
      { label: "DM Automation", icon: "icon-lightning" },
      { label: "Scheduling Posts", icon: "icon-images" },
    ],
  },
  {
    title: "MORE",
    items: [
      { label: "Wallet & Earnings", icon: "icon-wallet" },
      { label: "Learn & Earn", icon: "icon-book-open" },
    ],
  },
];

function Avatar({ initials }: { initials: string }) {
  return (
    <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#2b2b2b] font-[family-name:var(--font-manrope)] text-xs font-semibold tracking-[0.01em] text-white">
      {initials}
    </span>
  );
}

function NavRow({ item, active }: { item: NavItem; active: boolean }) {
  const content = (
    <>
      <span className="flex items-center gap-2.5">
        <Image src={`/images/dashboard/${item.icon}.svg`} alt="" width={16} height={16} className="shrink-0" />
        {item.label}
      </span>
      {item.badge ? (
        <span className="flex size-[18px] items-center justify-center rounded-[9px] bg-[#e5484d] text-xs leading-4 text-white">
          {item.badge}
        </span>
      ) : null}
    </>
  );
  const rowClass = `flex w-full items-center justify-between rounded-lg border px-2.5 py-[9px] text-base leading-6 text-[#353241] ${active ? "border-[#e2e0e6] bg-white" : "border-transparent"}`;

  return item.href ? (
    <GuardedLink href={item.href} aria-current={active ? "page" : undefined} className={`${rowClass} hover:bg-white`}>
      {content}
    </GuardedLink>
  ) : (
    <span className={rowClass}>{content}</span>
  );
}

/** Figma "Sidebar" (C0 and every Bookings frame): 266px, #f5f6f9, grouped navigation and the account block. */
export function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col gap-5 overflow-y-auto border border-[#c0bebc] bg-[#f5f6f9] px-5 py-6">
      <div className="flex items-center gap-2">
        <span aria-hidden="true" className="size-6 rounded-md bg-[#18171d]" />
        <span className="text-base font-semibold leading-6 text-[#353241]">Creators.app</span>
      </div>

      <div className="flex flex-col gap-2">
        <p className="pb-1.5 pt-1 text-xs leading-4 text-[#6c6c77]">YOUR WEBSITE</p>
        <div className="flex h-14 w-full items-center gap-2.5 rounded-xl border border-[#e2e0e6] bg-white px-[11px]">
          <Avatar initials={DEMO_CREATOR.initials} />
          <span className="min-w-0 flex-1 truncate font-[family-name:var(--font-manrope)] text-[13px] font-medium text-[#353241]">{DEMO_CREATOR.websiteUrl}</span>
          <Image src="/images/dashboard/icon-caret-down.svg" alt="" width={16} height={16} className="shrink-0 -rotate-90" />
        </div>
      </div>

      <nav aria-label="Dashboard" className="flex flex-col gap-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.title} className="flex flex-col gap-0.5">
            <p className="pb-1.5 pl-2.5 pt-1 text-xs leading-4 text-[#6c6c77]">{group.title}</p>
            <ul className="flex flex-col gap-0.5">
              {group.items.map((item) => (
                <li key={item.label}>
                  <NavRow item={item} active={Boolean(item.href && pathname.startsWith(item.href))} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="mt-auto flex h-[63px] w-full shrink-0 items-center justify-between gap-2 rounded-xl border border-[#e2e0e6] bg-white px-2.5">
        <Avatar initials={DEMO_CREATOR.account.initials} />
        <div className="min-w-0 flex-1 font-[family-name:var(--font-manrope)]">
          <p className="truncate text-sm font-semibold leading-6 text-[#353241]">{DEMO_CREATOR.account.name}</p>
          <p className="truncate text-[11px] leading-4 text-[#6c6c77]">{DEMO_CREATOR.account.email}</p>
        </div>
        <span aria-hidden="true" className="flex w-4 shrink-0 flex-col gap-px">
          <Image src="/images/dashboard/icon-caret-down.svg" alt="" width={16} height={16} className="rotate-180" />
          <Image src="/images/dashboard/icon-caret-down.svg" alt="" width={16} height={16} />
        </span>
      </div>
    </div>
  );
}
