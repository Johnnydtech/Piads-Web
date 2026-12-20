"use client";
import { useEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import GeneratorAccess, {
  generatorRequest,
} from "@/app/(marketing)/airbnb-welcome-book-generator/GeneratorAccess";
import access from "@/app/(marketing)/airbnb-welcome-book-generator/access.module.css";
import {
  guestOrigin,
  guestHandoff,
  type RoomPreview,
} from "@/lib/room-preview";
import { sendWelcomeGuide } from "@/lib/send-welcome-guide";
import type { GuestPanelStyle } from "./GuestPanelPicker";
import styles from "./host-room-hero.module.css";

export async function prepare(
  preview: RoomPreview,
  panel: GuestPanelStyle,
  token: string,
) {
  const { tv, phone } = preview;
  const form = new FormData();
  let landmark: string | undefined;
  if (tv.background_url) {
    const api = new URL(
      process.env.NEXT_PUBLIC_API_URL || "https://api.piads.co",
    );
    const url = new URL(tv.background_url, api);
    if (preview.listingPhoto) {
      const image = await fetch(url, {
        signal: AbortSignal.timeout(15000),
        referrerPolicy: "no-referrer",
      });
      if (!image.ok) throw Error("Your photo didn’t load. Please try again.");
      form.append("image", await image.blob(), "guide-artwork.jpg");
    } else if (
      url.origin === api.origin &&
      url.pathname === "/api/v1/places/photo"
    ) {
      landmark = url.searchParams.get("name") || undefined;
    }
  }
  form.append(
    "draft",
    JSON.stringify({
      guest_panel_style: panel,
      guide_style: phone.design?.style,
      welcome_message: tv.welcome_message,
      checkout_text: tv.checkout_text,
      house_notes: phone.house_notes,
      landmark_photo: landmark,
      picks: tv.picks.map(({ place_id, name, blurb }) => ({
        place_id,
        name,
        blurb: blurb || "",
      })),
    }),
  );
  const transfer = await generatorRequest("transfer", {
    method: "POST",
    headers: { Authorization: "Bearer " + token },
    body: form,
    signal: AbortSignal.timeout(45000),
  });
  return {
    importToken: transfer.token,
    propertyName: tv.property_name,
    createdAt: Date.now(),
  };
}

export function RoomConnect({
  fromListing,
  preview,
  panel,
  open,
  close,
}: {
  fromListing: boolean;
  preview: RoomPreview;
  panel: GuestPanelStyle;
  open: boolean;
  close: () => void;
}) {
  const [verified, setVerified] = useState<{ token: string; email: string }>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const cleanup = useRef<() => void>();
  const previous = useRef<Window | null>(null);
  useEffect(() => () => cleanup.current?.(), []);
  async function connect() {
    if (!verified || busy || !guestOrigin || !guestHandoff) return;
    if (previous.current && !previous.current.closed) {
      previous.current.focus();
      return;
    }
    const popup = window.open("about:blank", "_blank");
    if (!popup) {
      setError("Allow a new tab for PiAds Guest and try again.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      const handoff = await prepare(preview, panel, verified.token);
      if (popup.closed) throw Error("Keep the new tab open to continue.");
      cleanup.current = sendWelcomeGuide(
        popup,
        guestOrigin,
        { ...handoff, preferPersonal: fromListing },
        () => {
          previous.current = popup;
          setBusy(false);
          close();
        },
        (message) => {
          setBusy(false);
          setError(message);
        },
      );
    } catch (err) {
      popup.close();
      setBusy(false);
      setError(
        err instanceof Error
          ? err.message
          : "We couldn’t save your guide. Try again.",
      );
    }
  }
  if (!verified)
    return (
      <GeneratorAccess
        tvSetup
        open={open}
        onClose={close}
        onVerified={(token, email) => setVerified({ token, email })}
      />
    );
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(value) => !value && !busy && close()}
    >
      <Dialog.Portal>
        <Dialog.Overlay className={access.overlay} />
        <Dialog.Content className={access.dialog}>
          <Dialog.Close
            className={access.close}
            aria-label="Close"
            disabled={busy}
          >
            <X size={20} />
          </Dialog.Close>
          <span className={access.eyebrow}>CONNECT YOUR TV</span>
          <Dialog.Title>{preview.tv.property_name}</Dialog.Title>
          <Dialog.Description data-ph-mask>
            Sign in to PiAds Guest with {verified.email}. Your welcome screen
            and local picks will be ready when you pair your TV.
          </Dialog.Description>
          <p className="my-4">
            Open the PiAds player on your TV, then enter its eight-character
            code in Guest.
          </p>
          {error && <p role="alert">{error}</p>}
          <button className={styles.action} disabled={busy} onClick={connect}>
            {busy ? "Preparing your guide…" : "Continue to PiAds Guest"}
          </button>
          <button
            className="mt-4 block underline"
            disabled={busy}
            onClick={() => {
              setVerified(undefined);
              setError("");
              previous.current = null;
            }}
          >
            Verify another email
          </button>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
