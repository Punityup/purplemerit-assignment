import Image from "next/image";
import { Card } from "@/components/bookings/bookings-ui";

/** Figma "Card / Barter collaborations" (C5). Read-only: eligibility comes from the Instagram follower count. */
export function BarterCard() {
  return (
    <Card
      title="Barter collaborations"
      description="Whether brands can offer you a product-exchange deal instead of a paid one — based on your Instagram follower count."
      gap={10}
    >
      <p className="flex items-center gap-2 text-[13px] font-semibold leading-normal text-[#18171d]">
        <Image src="/images/bookings/status-dot.svg" alt="" width={8} height={8} className="shrink-0" />
        Available to you — under 10,000 Instagram followers
      </p>
      <p className="text-xs leading-normal text-[#5f5f69]">AI never takes a barter call, even if your AI agent is on. You’ll handle those yourself.</p>
    </Card>
  );
}
