"use client";

import { useEffect, useState } from "react";
import GeneratorAccess from "@/app/(marketing)/airbnb-welcome-book-generator/GeneratorAccess";
import { RoomSource } from "@/components/room-source";
import { prepare } from "@/components/room-connect";
import {
  guestHandoff,
  guestOrigin,
  type RoomPreview,
} from "@/lib/room-preview";

// Keep the generator on its existing BotID and Turnstile origin. Only a short-lived,
// email-bound claim goes back to the Guest app, never the generator session.
export default function ImportRental() {
  const [request, setRequest] = useState("");
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<RoomPreview>();
  const [verify, setVerify] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    const id = location.hash.slice(1);
    if (
      guestHandoff &&
      window.parent !== window &&
      /^[a-f0-9-]{36}$/.test(id)
    ) {
      setRequest(id);
      window.parent.postMessage(
        { type: "piads:import-ready", request: id },
        guestOrigin,
      );
    }
  }, []);
  async function transfer(token: string) {
    if (!preview || busy || !request) return;
    setVerify(false);
    setBusy(true);
    try {
      const draft = await prepare(preview, "glass", token);
      window.parent.postMessage(
        { type: "piads:import-draft", request, draft },
        guestOrigin,
      );
    } catch {
      setError(
        "We couldn’t prepare this guide. Retry or enter another rental.",
      );
      setBusy(false);
    }
  }
  if (!request)
    return <p className="p-6">Open this importer from PiAds Guest.</p>;
  return (
    <main
      className="min-h-screen p-5 text-center text-[#173b30] bg-[#f8f9f5]"
      data-ph-mask
    >
      {preview ? (
        <div className="grid justify-items-center gap-4">
          {preview.tv.background_url && (
            <img
              alt=""
              className="rounded-2xl w-full max-w-sm h-40 object-cover"
              referrerPolicy="no-referrer"
              src={
                new URL(
                  preview.tv.background_url,
                  process.env.NEXT_PUBLIC_API_URL || "https://api.piads.co",
                ).href
              }
            />
          )}
          {preview.credit && <small>{preview.credit}</small>}
          <h1 className="font-semibold text-xl break-words max-w-full">
            {preview.tv.property_name}
          </h1>
          {preview.tv.picks.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold">Nearby picks</h2>
              <ul className="flex flex-wrap gap-2 justify-center mt-2">
                {preview.tv.picks.map((pick) => (
                  <li
                    key={pick.place_id}
                    className="rounded-xl bg-white px-3 py-2 text-sm"
                  >
                    {pick.name}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <p className="text-sm">Review your changes in Guest before saving.</p>
          {error && <p role="alert">{error}</p>}
          <button
            className="rounded-full bg-[#173b30] text-white py-3 px-6 font-semibold"
            disabled={busy}
            onClick={() => {
              setError("");
              setVerify(true);
            }}
          >
            {busy ? "Preparing guide…" : "Continue with this rental"}
          </button>
          <button
            disabled={busy}
            className="underline"
            onClick={() => {
              setPreview(undefined);
              setError("");
            }}
          >
            Choose another rental
          </button>
          {verify && (
            <GeneratorAccess
              guestImport
              tvSetup
              open
              onClose={() => setVerify(false)}
              onVerified={transfer}
            />
          )}
        </div>
      ) : (
        <>
          <p className="mt-5 mx-auto max-w-sm">
            Paste your Airbnb link or enter your rental address to find a TV
            background and nearby places.
          </p>
          <RoomSource
            embedded
            loading={busy}
            onLoading={setBusy}
            onReady={setPreview}
          />
        </>
      )}
    </main>
  );
}
