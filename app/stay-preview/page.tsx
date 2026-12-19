"use client";

import { useEffect, useState } from "react";
import GuestGuide from "../(marketing)/airbnb-welcome-book-generator/sample-guest-guide";
import type { GuestGuideData } from "../(marketing)/airbnb-welcome-book-generator/sample-guest-data";

export default function StayPreview() {
  const [phone, setPhone] = useState<GuestGuideData>();
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      const key = location.hash.slice(1);
      const response = await fetch("/api/room-preview", {
        headers: { "x-preview-key": key },
        cache: "no-store",
        signal: controller.signal,
      });
      if (!response.ok) throw Error();
      setPhone(await response.json());
    }
    load().catch(() => {
      if (!controller.signal.aborted)
        setError("This preview expired or is unavailable.");
    });
    return () => controller.abort();
  }, []);
  return (
    <main className="mx-auto max-w-xl" data-ph-mask>
      <p
        role="status"
        className="bg-[#153c32] p-3 text-center text-sm text-white"
      >
        {phone
          ? "PiAds · Temporary guest preview"
          : error || "Opening your guide…"}
      </p>
      {error && (
        <a className="block p-6 text-center underline" href="/">
          Create a new preview
        </a>
      )}
      {phone && <GuestGuide guide={phone} />}
    </main>
  );
}
