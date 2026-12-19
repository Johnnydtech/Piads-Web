import { GUEST_URL } from "./app-downloads";
import type { GuestGuideData } from "@/app/(marketing)/airbnb-welcome-book-generator/sample-guest-data";
import type { WelcomeScreenData } from "@/components/welcome-screen";

export type RoomPreview = {
  tv: WelcomeScreenData;
  phone: GuestGuideData;
  credit: string;
  listingPhoto: boolean;
  key: string | null;
};

export const guestOrigin = GUEST_URL.replace(
  /\/$/,
  "",
);
export const stagingGuest =
  (process.env.NODE_ENV === "development" ||
    process.env.NEXT_PUBLIC_SITE_URL ===
      "https://piads-host-staging.vercel.app") &&
  guestOrigin === "https://piads-guest-staging.vercel.app";

// Never send a draft across staging and production.
export const guestHandoff = stagingGuest || (
  guestOrigin === "https://guest.piads.co" &&
  (!process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_API_URL.replace(/\/$/, "") === "https://api.piads.co") &&
  ["https://piads.co", "https://www.piads.co"].includes(
    (process.env.NEXT_PUBLIC_SITE_URL || "https://www.piads.co").replace(/\/$/, ""),
  )
);
