"use client";
import { useState, useEffect } from "react";
import type { RoomPreview } from "@/lib/room-preview";
import { sampleGuest } from "@/app/(marketing)/airbnb-welcome-book-generator/sample-experience";
import { SAMPLE_SPONSOR } from "@/app/(marketing)/airbnb-welcome-book-generator/demo";
import type { SampleStyle } from "@/app/(marketing)/airbnb-welcome-book-generator/samples/sample-data";
import type { GuestGuideData } from "@/app/(marketing)/airbnb-welcome-book-generator/sample-guest-data";

// Only marketing previews receive these fictional details. A host's private
// credentials never belong in a public landing-page preview.
export function demoBook(guide: GuestGuideData): GuestGuideData {
  return {
    ...guide,
    wifi: { ssid: "Guest-WiFi", password: "sample-only", security: "WPA" },
    sponsor: SAMPLE_SPONSOR,
  };
}
export function usePhoneGuide(preview: RoomPreview | null, theme: SampleStyle) {
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(location.origin), []);
  const path = preview
    ? preview.key
      ? "/stay-preview#" + preview.key
      : null
    : "/stay-preview?style=" + theme;
  return {
    guide: preview ? demoBook(preview.phone) : sampleGuest(theme),
    url: origin && path ? origin + path : null,
  };
}
export type PhoneGuide = ReturnType<typeof usePhoneGuide>;
