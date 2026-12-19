"use client";

import Image from "next/image";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { type DismissReason, useDismiss } from "@/components/bookings/use-dismiss";
import { type Minutes, formatTime } from "@/lib/bookings/time";

export interface TimeOption {
  value: Minutes;
  /** Already part of the day's hours: shown greyed out with "In use" and cannot be picked. */
  inUse: boolean;
}

interface TimeSelectProps {
  /** Accessible name, e.g. "Start time". */
  label: string;
  value: Minutes;
  options: readonly TimeOption[];
  onChange: (value: Minutes) => void;
}

/**
 * Figma "Select" with its "Time list" (C25). A native <select> cannot grey out options with an "In use" tag, so this is
 * a listbox button: arrow keys move through the free times, Enter or Space picks one, Escape closes the list.
 */
export function TimeSelect({ label, value, options, onChange }: TimeSelectProps) {
  const id = useId();
  const listId = `${id}-list`;
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const close = useCallback((restoreFocus: boolean) => {
    setOpen(false);
    if (restoreFocus) buttonRef.current?.focus();
  }, []);

  const dismiss = useCallback((reason: DismissReason) => close(reason === "escape"), [close]);
  useDismiss(containerRef, open, dismiss);

  // On open, focus the list and centre the selected time in it.
  useEffect(() => {
    const list = listRef.current;
    if (!open || !list) return;
    list.focus();
    const selected = list.querySelector<HTMLElement>('[aria-selected="true"]');
    if (selected) list.scrollTop = selected.offsetTop - (list.clientHeight - selected.offsetHeight) / 2;
  }, [open]);

  // Keep the active option in view inside the list without scrolling the page.
  useEffect(() => {
    const list = listRef.current;
    const option = list?.children[activeIndex] as HTMLElement | undefined;
    if (!list || !option) return;
    if (option.offsetTop < list.scrollTop) list.scrollTop = option.offsetTop;
    else if (option.offsetTop + option.offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTop = option.offsetTop + option.offsetHeight - list.clientHeight;
    }
  }, [activeIndex]);

  function openList() {
    setActiveIndex(Math.max(0, options.findIndex((option) => option.value === value)));
    setOpen(true);
  }

  /** The next free option from `from` in direction `step`, or `from` when there is none. */
  function nextFree(from: number, step: 1 | -1): number {
    for (let index = from + step; index >= 0 && index < options.length; index += step) {
      if (!options[index].inUse) return index;
    }
    return from;
  }

  function choose(index: number) {
    const option = options[index];
    if (!option || option.inUse) return;
    onChange(option.value);
    close(true);
  }

  function handleButtonKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    openList();
  }

  function handleListKeyDown(event: KeyboardEvent<HTMLUListElement>) {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setActiveIndex((index) => nextFree(index, 1));
        break;
      case "ArrowUp":
        event.preventDefault();
        setActiveIndex((index) => nextFree(index, -1));
        break;
      case "Home":
        event.preventDefault();
        setActiveIndex(nextFree(-1, 1));
        break;
      case "End":
        event.preventDefault();
        setActiveIndex(nextFree(options.length, -1));
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        choose(activeIndex);
        break;
      case "Tab":
        close(false);
        break;
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-label={`${label}, ${formatTime(value)}`}
        onClick={() => (open ? close(false) : openList())}
        onKeyDown={handleButtonKeyDown}
        className={`flex items-center gap-1.5 rounded-lg border bg-white px-2.5 py-[7px] text-[13px] font-medium leading-normal text-[#18171d] ${
          open ? "border-[#18171d] shadow-[0_0_0_0.5px_#18171d]" : "border-[#e6e3de] hover:border-[#d8d5cf]"
        }`}
      >
        {formatTime(value)}
        <Image src="/images/bookings/icon-caret-down-11.svg" alt="" width={11} height={11} />
      </button>

      {open ? (
        <div className="absolute left-0 top-full z-30 mt-1.5 flex w-[190px] flex-col gap-0.5 rounded-[10px] border border-[#e6e3de] bg-white px-1.5 pb-2.5 pt-1.5 shadow-[0_8px_12px_#00000024]">
          <ul
            ref={listRef}
            id={listId}
            role="listbox"
            tabIndex={-1}
            aria-label={label}
            aria-activedescendant={`${id}-option-${activeIndex}`}
            onKeyDown={handleListKeyDown}
            className="relative flex max-h-[196px] flex-col gap-0.5 overflow-y-auto outline-none [scrollbar-width:thin]"
          >
            {options.map((option, index) => {
              const selected = option.value === value;
              const active = index === activeIndex;
              return (
                <li
                  key={option.value}
                  id={`${id}-option-${index}`}
                  role="option"
                  aria-selected={selected}
                  aria-disabled={option.inUse || undefined}
                  onClick={() => choose(index)}
                  onPointerMove={() => {
                    if (!option.inUse) setActiveIndex(index);
                  }}
                  className={`flex shrink-0 items-center gap-2 rounded-md px-2.5 py-[7px] text-[13px] leading-normal ${
                    option.inUse ? "cursor-not-allowed text-[#bebdc4]" : "cursor-pointer text-[#18171d]"
                  } ${selected ? "bg-[#f3f2f0] font-semibold" : active ? "bg-[#f5f6f9]" : ""} ${active ? "ring-1 ring-inset ring-[#d8d5cf]" : ""}`}
                >
                  <span className="flex-1">{formatTime(option.value)}</span>
                  {option.inUse ? <span className="text-[10px] font-medium">In use</span> : null}
                  {selected ? <Image src="/images/bookings/icon-check-12-dark.svg" alt="" width={12} height={12} /> : null}
                </li>
              );
            })}
          </ul>
          <div aria-hidden="true" className="h-px shrink-0 bg-[#e6e3de]" />
          <p className="text-[11px] leading-normal text-[#8a8a96]">Times already in your hours are greyed out.</p>
        </div>
      ) : null}
    </div>
  );
}
