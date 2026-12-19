import Image from "next/image";
import type { CallStat } from "@/lib/bookings/demo-data";

const COUNT = new Intl.NumberFormat("en-IN");

/** Figma C1 stats row: four totals, each with its change since last week, above a divider. */
export function CallStats({ stats }: { stats: readonly CallStat[] }) {
  return (
    <section aria-label="Totals" className="flex flex-col gap-6">
      <ul className="grid gap-x-6 gap-y-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <li key={stat.label} className="flex h-[134px] flex-col gap-5 rounded-[7px] border border-[#ededed] px-2.5 pb-6 pt-2.5">
            <div className="flex h-16 items-start gap-[5px] rounded-[4px] bg-[#f5f5f5] p-1.5">
              <span className="flex shrink-0 rounded-[4px] bg-[#e5deeb] p-0.5">
                <Image src="/images/calls/icon-broadcast.svg" alt="" width={15} height={15} />
              </span>
              <p className="flex min-w-0 flex-col">
                <span className="text-[15px] leading-[1.4] text-[#757575]">{stat.label}</span>
                <span className="text-lg font-semibold leading-normal text-black">{COUNT.format(stat.value)}</span>
              </p>
            </div>
            <p className="flex items-center gap-1 text-base font-medium leading-normal">
              <Image src="/images/calls/icon-trend-up.svg" alt="" width={17} height={17} />
              <span className="text-[#393]">+{COUNT.format(stat.change)}</span>
              <span className="text-[#929292]">from last week</span>
            </p>
          </li>
        ))}
      </ul>
      <hr className="border-[#ededed]" />
    </section>
  );
}
