export type ContactMethod = "email" | "phone";

/** What the creator enters on "Complete your profile"; it fills the website preview that follows. */
export interface CreatorProfile {
  firstName: string;
  lastName: string;
  username: string;
  /** Data URL of the cropped photo the creator chose. */
  photoUrl: string;
  /** Zoom chosen in the crop dialog, applied as a CSS scale. */
  photoZoom: number;
}
