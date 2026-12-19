"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { AuthForm } from "@/components/auth/auth-ui";

interface PhotoDialogProps {
  /** Prefix for the title and description ids. */
  id: string;
  role: "dialog" | "alertdialog";
  title: string;
  description: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
  children: ReactNode;
}

/**
 * Modal shared by the photo steps. It takes focus when it opens and gives it back when it closes; Enter confirms and
 * Escape cancels only this dialog, not the sign-in modal underneath.
 */
function PhotoDialog({ id, role, title, description, confirmLabel, onCancel, onConfirm, children }: PhotoDialogProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    titleRef.current?.focus();
    return () => opener?.focus();
  }, []);

  function handleKeyDown(event: KeyboardEvent<HTMLFormElement>) {
    if (event.key !== "Escape") return;
    // Marks the key as handled so the sign-in modal underneath stays open.
    event.preventDefault();
    onCancel();
  }

  return (
    <div className="auth-modal-backdrop" role="presentation">
      <AuthForm
        onSubmit={onConfirm}
        onKeyDown={handleKeyDown}
        className="auth-modal"
        role={role}
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-description`}
      >
        <h2 ref={titleRef} id={`${id}-title`} data-auth-heading tabIndex={-1} className="auth-modal-title">{title}</h2>
        <p id={`${id}-description`} className="auth-modal-text">{description}</p>
        {children}
        <div className="auth-modal-actions">
          <button type="button" onClick={onCancel} className="auth-modal-cancel">Cancel</button>
          <button type="submit" className="auth-modal-confirm">{confirmLabel}</button>
        </div>
      </AuthForm>
    </div>
  );
}

interface CropDialogProps {
  imageUrl: string;
  zoom: number;
  onZoomChange: (zoom: number) => void;
  onCancel: () => void;
  onSave: () => void;
}

// Figma 1:2506 (crop after upload).
export function CropDialog({ imageUrl, zoom, onZoomChange, onCancel, onSave }: CropDialogProps) {
  return (
    <PhotoDialog
      id="crop"
      role="dialog"
      title="Crop your photo"
      description="For best results, use a PNG or JPG image at least 300 × 300px."
      confirmLabel="Save Photo"
      onCancel={onCancel}
      onConfirm={onSave}
    >
      <div className="photo-crop-window">
        {/* eslint-disable-next-line @next/next/no-img-element -- a local data URL chosen by the user */}
        <img src={imageUrl} alt="Preview of the selected profile photo" className="h-full w-full object-cover" style={{ transform: `scale(${zoom})` }} />
        <span className="photo-crop-circle" aria-hidden="true" />
      </div>
      <div className="photo-zoom">
        <Image src="/images/icon-zoom-out.svg" alt="" width={16} height={16} className="shrink-0" />
        <input type="range" min={1} max={3} step={0.05} value={zoom} onChange={(event) => onZoomChange(Number(event.target.value))} aria-label="Zoom" className="photo-zoom-range" />
        <Image src="/images/icon-zoom-in.svg" alt="" width={20} height={20} className="shrink-0" />
      </div>
    </PhotoDialog>
  );
}

interface UploadFailureDialogProps {
  onCancel: () => void;
  onRetry: () => void;
}

// Figma 1:1728 (crop photo, upload failed).
export function UploadFailureDialog({ onCancel, onRetry }: UploadFailureDialogProps) {
  return (
    <PhotoDialog
      id="upload-failed"
      role="alertdialog"
      title="Upload failed"
      description="Check your connection and try again."
      confirmLabel="Try Again"
      onCancel={onCancel}
      onConfirm={onRetry}
    >
      <div className="upload-failed-placeholder" aria-hidden="true">
        <span className="upload-failed-icon"><Image src="/images/icon-alert.svg" alt="" width={28} height={28} /></span>
        Upload failed
      </div>
    </PhotoDialog>
  );
}
