"use client";

import { useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { getPhotoFileError } from "@/lib/auth/validation";

const PHOTO_REQUIRED_ERROR = "A profile photo is required";

interface PhotoSelection {
  /** Data URL of the image. */
  url: string;
  /** Zoom chosen in the crop dialog, applied as a CSS scale. */
  zoom: number;
}

/**
 * Profile photo state: picking a file, validating it, cropping it and retrying a failed read. The saved photo only
 * changes when a crop is saved, so cancelling keeps the previous one.
 */
export function useProfilePhoto() {
  const [photo, setPhoto] = useState<PhotoSelection | null>(null);
  const [crop, setCrop] = useState<PhotoSelection | null>(null);
  const [error, setError] = useState("");
  const [uploadFailed, setUploadFailed] = useState(false);
  const lastFile = useRef<File | null>(null);

  function readFile(file: File) {
    lastFile.current = file;
    const fileError = getPhotoFileError(file);
    setError(fileError ?? "");
    if (fileError) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setCrop({ url: reader.result, zoom: 1 });
      else setUploadFailed(true);
    };
    reader.onerror = () => setUploadFailed(true);
    reader.readAsDataURL(file);
  }

  return {
    photo,
    crop,
    error,
    uploadFailed,
    selectFile(event: ChangeEvent<HTMLInputElement>) {
      const file = event.target.files?.[0];
      // Clear the input so choosing the same file again still fires a change.
      event.target.value = "";
      if (file) readFile(file);
    },
    setCropZoom(zoom: number) {
      setCrop((current) => (current ? { ...current, zoom } : current));
    },
    saveCrop() {
      if (!crop) return;
      setPhoto(crop);
      setError("");
      setCrop(null);
    },
    cancelCrop() {
      setCrop(null);
    },
    dismissFailure() {
      setUploadFailed(false);
    },
    retry() {
      setUploadFailed(false);
      if (lastFile.current) readFile(lastFile.current);
    },
    showRequiredError() {
      setError(PHOTO_REQUIRED_ERROR);
    },
  };
}
