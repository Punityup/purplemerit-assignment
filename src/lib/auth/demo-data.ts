/**
 * Stand-ins for the backend, which is out of scope for this assignment. They drive the Figma states that a real
 * server would trigger: an existing account, the one correct one-time code and a username that is already taken.
 */

/** Signing in with this email opens "Enter your password"; any other valid email opens "Create a password". */
export const DEMO_EXISTING_EMAIL = "aanya@example.com";

/** The only code accepted on the verification step; any other code shows the "didn't match" error. */
export const DEMO_OTP = "482916";

/** Choosing this username shows the "already taken" state with the suggestions below. */
export const DEMO_TAKEN_USERNAME = "aanya";

export const USERNAME_SUGGESTIONS = ["aanya.kapoor", "aanya_k", "itsaanya"] as const;

/** Seconds before "Resend code" becomes available on the verification step. */
export const OTP_RESEND_SECONDS = 30;
