"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useBookings } from "@/components/bookings/bookings-provider";
import { type AvailabilitySettings, changedAreas } from "@/lib/bookings/availability";
import { DEMO_SAVE_DELAY_MS } from "@/lib/bookings/demo-data";

const SAVED_MESSAGE = "Availability saved · Your booked calls stay as they are";

/**
 * The availability being edited. Changes stay in a draft until `save`, which stands in for a request: it shows
 * "Saving…" briefly, then stores the draft and confirms with a toast (Figma C40 and C40b).
 */
export function useAvailabilityDraft() {
  const { availability: saved, saveAvailability, notify } = useBookings();
  const [draft, setDraft] = useState<AvailabilitySettings>(saved);
  const [saving, setSaving] = useState(false);
  const saveTimer = useRef<number | undefined>(undefined);

  const changes = useMemo(() => changedAreas(saved, draft), [saved, draft]);

  useEffect(() => () => window.clearTimeout(saveTimer.current), []);

  /** Resolves once the draft is stored, so a caller can navigate afterwards ("Save and leave"). */
  const save = useCallback(() => {
    const snapshot = draft;
    setSaving(true);
    return new Promise<void>((resolve) => {
      saveTimer.current = window.setTimeout(() => {
        saveAvailability(snapshot);
        setSaving(false);
        notify(SAVED_MESSAGE);
        resolve();
      }, DEMO_SAVE_DELAY_MS);
    });
  }, [draft, notify, saveAvailability]);

  const discard = useCallback(() => setDraft(saved), [saved]);

  return { draft, updateDraft: setDraft, changes, isDirty: changes.length > 0, saving, save, discard };
}
