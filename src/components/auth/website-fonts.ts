import { DM_Sans, Figtree, Urbanist } from "next/font/google";

// Font choices offered in the website preview's "Make it yours" panel (Figma 1:2479).
// Geist is already loaded by the root layout. These load only when the preview is shown.
export const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"], preload: false });
export const dmSans = DM_Sans({ variable: "--font-dm-sans", subsets: ["latin"], preload: false });
export const urbanist = Urbanist({ variable: "--font-urbanist", subsets: ["latin"], preload: false });
