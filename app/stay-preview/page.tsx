"use client";

import { useEffect, useRef, useState } from "react";
import { StayRemote } from "@/components/stay-remote";
import { sampleGuest } from "../(marketing)/airbnb-welcome-book-generator/sample-experience";
import type { GuestGuideData } from "../(marketing)/airbnb-welcome-book-generator/sample-guest-data";
import type { RemoteView } from "@/lib/remote-view";

export default function StayPreview() {
  const [guide, show] = useState<GuestGuideData>();
  const [view, setView] = useState<RemoteView>("home");
  const [status, setStatus] = useState("Opening remote…");
  const pending = useRef(Promise.resolve());
  function choose(next: RemoteView) {
    setView(next);
    const key = location.hash.slice(1);
    pending.current = pending.current.then(async () => {
      try {
        const res = await fetch("/api/room-preview", {
          method: "PATCH",
          headers: { "Content-Type": "application/json", "x-preview-key": key },
          body: JSON.stringify({ view: next }),
          signal: AbortSignal.timeout(6500),
        });
        setStatus(
          res.ok
            ? "TV preview remote"
            : res.status === 404
              ? "Preview expired"
              : "TV unavailable · Try again",
        );
      } catch {
        setStatus("TV unavailable · Try again");
      }
    });
  }
  useEffect(() => {
    const controller = new AbortController();
    const key = location.hash.slice(1);
    async function load() {
      const r = await fetch("/api/room-preview", {
        headers: { "x-preview-key": key },
        cache: "no-store",
        signal: controller.signal,
      });
      if (!r.ok) throw Error();
      const data = await r.json();
      if (controller.signal.aborted) return;
      show(data.sample ? sampleGuest("clay") : data);
      choose("home");
    }
    load().catch(() => {
      if (!controller.signal.aborted)
        setStatus("This preview expired or is unavailable.");
    });
    const rePair = () => location.reload();
    window.addEventListener("hashchange", rePair);
    return () => {
      window.removeEventListener("hashchange", rePair);
      controller.abort();
    };
  }, []);
  return (
    <main
      className="mx-auto max-w-md"
      style={{ height: "100dvh" }}
      data-ph-mask
    >
      {guide ? (
        <StayRemote
          controls={{ guide, view, choose, url: null }}
          status={status}
        />
      ) : (
        <p className="p-6" role="status">
          {status}
        </p>
      )}
    </main>
  );
}
