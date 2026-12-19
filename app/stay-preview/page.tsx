"use client";
import { useState, useEffect } from "react";
import StayBook from "@/components/stay-book";
import { demoBook } from "@/components/phone-guide";
import { sampleGuest } from "../(marketing)/airbnb-welcome-book-generator/sample-experience";
import { SAMPLE_STYLES } from "../(marketing)/airbnb-welcome-book-generator/samples/sample-data";
import type { GuestGuideData } from "../(marketing)/airbnb-welcome-book-generator/sample-guest-data";

export default function PhonePreview() {
  const [guide, show] = useState<GuestGuideData>();
  const [failed, fail] = useState(false);
  useEffect(() => {
    const abort = new AbortController();
    async function load() {
      const key = location.hash.slice(1);
      const sample = SAMPLE_STYLES.find(
        (item) =>
          item.key === new URLSearchParams(location.search).get("style"),
      );
      if (!key && sample) {
        show(sampleGuest(sample.key));
        return;
      }
      if (!key) throw Error();
      const r = await fetch("/api/room-preview", {
        headers: { "x-preview-key": key },
        cache: "no-store",
        signal: abort.signal,
      });
      if (!r.ok) throw Error();
      const data = await r.json();
      if (!abort.signal.aborted)
        show(data.sample ? sampleGuest("clay") : demoBook(data));
    }
    load().catch(() => {
      if (!abort.signal.aborted) fail(true);
    });
    const reopen = () => location.reload();
    window.addEventListener("hashchange", reopen);
    return () => {
      abort.abort();
      window.removeEventListener("hashchange", reopen);
    };
  }, []);
  return (
    <main
      className="mx-auto max-w-md"
      style={{ height: "100dvh" }}
      data-ph-mask
    >
      {guide ? (
        <StayBook guide={guide} demo />
      ) : (
        <p className="p-6" role="status">
          {failed
            ? "This preview is unavailable. Create a fresh preview and scan again."
            : "Opening your guest book…"}
        </p>
      )}
    </main>
  );
}
