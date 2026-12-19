import Image from "next/image";
import type { ButtonHTMLAttributes, ChangeEvent, ReactNode } from "react";
import type { SelectOption } from "@/lib/bookings/availability";

type ButtonVariant = "primary" | "secondary" | "outline" | "danger" | "dangerOutline";
type ButtonSize = "sm" | "md";

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-[#18171d] text-white hover:enabled:bg-[#353241] disabled:bg-[#eceae7] disabled:text-[#a09fa8]",
  secondary: "border border-[#e6e3de] bg-white text-[#18171d] hover:enabled:bg-[#f5f6f9]",
  /** The calls pages draw outlined buttons with a #e2e0e6 border. */
  outline: "border border-[#e2e0e6] bg-white text-[#18171d] hover:enabled:bg-[#f5f6f9]",
  danger: "bg-[#d94848] text-white hover:enabled:bg-[#c43c3c]",
  dangerOutline: "border border-[#d94848] bg-white text-[#d94848] hover:enabled:bg-[#fff5f5]",
};

/** Figma buttons: 13px with 14×8 padding (sm) or 14px with 18×11 padding (md), 10px corners. */
const BUTTON_SIZES: Record<ButtonSize, string> = {
  sm: "px-3.5 py-2 text-[13px]",
  md: "px-[18px] py-[11px] text-sm",
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /**
   * Work in progress, as in "Saving…" (Figma C40): a dark button that ignores clicks. It stays focusable, unlike a
   * disabled button, so keyboard focus is not lost while the work runs.
   */
  busy?: boolean;
}

export function Button({ variant = "primary", size = "md", busy = false, type = "button", className = "", onClick, ...props }: ButtonProps) {
  const tone = busy ? "cursor-wait bg-[#353241] text-white" : BUTTON_VARIANTS[variant];
  return (
    <button
      type={type}
      aria-disabled={busy || undefined}
      onClick={busy ? undefined : onClick}
      className={`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[10px] font-semibold leading-normal transition-colors ${tone} ${BUTTON_SIZES[size]} ${className}`.trim()}
      {...props}
    />
  );
}

/** Spacing between a card's rows, which differs per card in Figma. */
const CARD_GAPS = { 10: "gap-2.5", 12: "gap-3", 14: "gap-3.5" } as const;

interface CardProps {
  title: string;
  description?: ReactNode;
  gap?: keyof typeof CARD_GAPS;
  className?: string;
  children?: ReactNode;
}

/** Figma side cards: 1px #e2e0e6 border, 14px corners, 20px padding, 15px semibold title. */
export function Card({ title, description, gap = 12, className = "", children }: CardProps) {
  return (
    <section className={`flex flex-col rounded-[14px] border border-[#e2e0e6] p-5 ${CARD_GAPS[gap]} ${className}`.trim()}>
      <h2 className="text-[15px] font-semibold leading-normal text-[#18171d]">{title}</h2>
      {description ? <p className="text-xs leading-normal text-[#5f5f69]">{description}</p> : null}
      {children}
    </section>
  );
}

interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Accessible name when no visible label wraps the box. */
  label?: string;
  disabled?: boolean;
  /** 20px in the weekly hours list, 18px in popovers. */
  size?: "md" | "sm";
  /** Shown checked but greyed out, as in "Same hours" (Figma C26b). */
  muted?: boolean;
}

/** Native checkbox drawn as the Figma box: dark and ticked when on, outlined when off. */
export function Checkbox({ checked, onChange, label, disabled, size = "md", muted = false }: CheckboxProps) {
  const box = size === "md" ? "size-5" : "size-[18px]";
  const tone = muted
    ? "border border-[#d8d5cf] bg-[#f3f2f0]"
    : checked
      ? "bg-[#18171d]"
      : `bg-white border-[#d8d5cf] ${size === "md" ? "border-[1.5px]" : "border"}`;
  const tick = muted ? "/images/bookings/icon-check-12-muted.svg" : size === "md" ? "/images/bookings/icon-check.svg" : "/images/bookings/icon-check-12-white.svg";

  return (
    <span className={`relative inline-flex shrink-0 items-center justify-center rounded-[5px] ${box} ${tone}`}>
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        aria-label={label}
        onChange={(event: ChangeEvent<HTMLInputElement>) => onChange(event.target.checked)}
        className="absolute inset-0 m-0 cursor-pointer appearance-none rounded-[5px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7c5cfc] disabled:cursor-not-allowed"
      />
      {checked ? <Image src={tick} alt="" width={size === "md" ? 13 : 12} height={size === "md" ? 13 : 12} className="pointer-events-none" /> : null}
    </span>
  );
}

interface SelectPillProps<T extends string | number> {
  label: string;
  value: T;
  options: readonly SelectOption<T>[];
  onChange: (value: T) => void;
}

/** Figma "Select" in booking rules: grey pill with an 11px caret, on a native <select> for keyboard and screen readers. */
export function SelectPill<T extends string | number>({ label, value, options, onChange }: SelectPillProps<T>) {
  return (
    <span className="relative inline-flex shrink-0 items-center">
      <select
        aria-label={label}
        value={String(value)}
        onChange={(event) => {
          const option = options.find((item) => String(item.value) === event.target.value);
          if (option) onChange(option.value);
        }}
        className="cursor-pointer appearance-none rounded-lg bg-[#f5f6f9] py-[7px] pl-2.5 pr-[27px] text-[13px] font-medium leading-normal text-[#18171d]"
      >
        {options.map((option) => (
          <option key={String(option.value)} value={String(option.value)}>{option.label}</option>
        ))}
      </select>
      <Image src="/images/bookings/icon-caret-down-11.svg" alt="" width={11} height={11} className="pointer-events-none absolute right-2.5" />
    </span>
  );
}
