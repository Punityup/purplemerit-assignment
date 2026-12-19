"use client";

import { Card, SelectPill } from "@/components/bookings/bookings-ui";
import {
  ADVANCE_OPTIONS,
  BREAK_OPTIONS,
  type BookingRules,
  NOTICE_OPTIONS,
  RECOMMENDED_RULES,
  type SelectOption,
} from "@/lib/bookings/availability";

interface RuleField {
  key: keyof BookingRules;
  label: string;
  options: readonly SelectOption<number>[];
}

const RULE_FIELDS: readonly RuleField[] = [
  { key: "breakMinutes", label: "Break between calls", options: BREAK_OPTIONS },
  { key: "noticeHours", label: "Notice before a booking", options: NOTICE_OPTIONS },
  { key: "advanceDays", label: "Book up to", options: ADVANCE_OPTIONS },
];

interface BookingRulesCardProps {
  rules: BookingRules;
  onChange: (rules: BookingRules) => void;
}

/** Figma "Card / Booking rules" (C5). */
export function BookingRulesCard({ rules, onChange }: BookingRulesCardProps) {
  return (
    <Card title="Booking rules" description="Recommended settings — most creators keep these." gap={14}>
      {RULE_FIELDS.map((field) => (
        <div key={field.key} className="flex items-center gap-2.5">
          <span className="min-w-0 flex-1 text-[13px] font-medium leading-normal text-[#353241]">{field.label}</span>
          <SelectPill label={field.label} value={rules[field.key]} options={field.options} onChange={(value) => onChange({ ...rules, [field.key]: value })} />
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange(RECOMMENDED_RULES)}
        className="self-start text-xs font-semibold leading-normal text-[#353241] hover:text-[#18171d] hover:underline"
      >
        Reset to recommended
      </button>
    </Card>
  );
}
