import type { GuestGuideData } from "@/app/(marketing)/airbnb-welcome-book-generator/sample-guest-data";
import type { WelcomeScreenData } from "@/components/welcome-screen";

export type RoomPreview = {
  tv: WelcomeScreenData;
  phone: GuestGuideData;
  credit: string;
  listingPhoto: boolean;
  key: string | null;
};

export const guestOrigin = process.env.NEXT_PUBLIC_GUEST_URL?.replace(
  /\/$/,
  "",
);
export const stagingGuest =
  (process.env.NODE_ENV === "development" ||
    process.env.NEXT_PUBLIC_SITE_URL ===
      "https://piads-host-staging.vercel.app") &&
  guestOrigin === "https://piads-guest-staging.vercel.app";
