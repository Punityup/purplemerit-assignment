/** Validation and formatting rules for the sign-in and onboarding forms. */

export const OTP_LENGTH = 6;
export const PHONE_LENGTH = 10;
export const USERNAME_MAX_LENGTH = 30;
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

const PHOTO_TYPES = /^image\/(png|jpeg)$/;

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

/** 8+ characters with at least one letter, one number and one symbol. */
export function isStrongPassword(value: string): boolean {
  return value.length >= 8 && /[a-z]/i.test(value) && /\d/.test(value) && /[^a-z\d]/i.test(value);
}

/** Usernames become the site URL (creators.app/<username>): lowercase letters, numbers, "." and "_" only. */
export function normalizeUsername(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9._]/g, "").slice(0, USERNAME_MAX_LENGTH);
}

export function countDigits(value: string): number {
  return value.replace(/\D/g, "").length;
}

export function isCompletePhone(value: string): boolean {
  return countDigits(value) >= PHONE_LENGTH;
}

/** Keeps the 10-digit national number (dropping a pasted +91) and groups it as "00000 00000". */
export function normalizePhone(value: string): string {
  const digits = value.replace(/\D/g, "");
  const national = (digits.length > PHONE_LENGTH && digits.startsWith("91") ? digits.slice(-PHONE_LENGTH) : digits).slice(0, PHONE_LENGTH);
  return national.length > 5 ? `${national.slice(0, 5)} ${national.slice(5)}` : national;
}

/** Display form with the country code, e.g. "+91 98765 43210". */
export function formatPhone(value: string): string {
  return `+91 ${normalizePhone(value)}`.trimEnd();
}

/** Returns the message to show for an unsuitable profile photo, or null when the file can be used. */
export function getPhotoFileError(file: File): string | null {
  if (file.size > MAX_PHOTO_BYTES) return "This file is too large. Please use a PNG or JPG under 5MB.";
  if (!PHOTO_TYPES.test(file.type)) return "Please choose a PNG or JPG image.";
  return null;
}
