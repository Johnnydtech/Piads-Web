"use client";
import { useState, useRef, useEffect, type FormEvent } from "react";
import { ArrowRight, MapPin, Smartphone } from "lucide-react";
import {
  guideSource,
  LISTING_IMPORT,
  looksLikeListing,
} from "@/lib/guest-guide-start";
import type { RoomPreview } from "@/lib/room-preview";
import { TurnstileWidget } from "./turnstile-widget";
import styles from "./host-room-hero.module.css";

export function RoomSource({
  phoneUrl,
  onReady,
  loading,
  onLoading,
}: {
  phoneUrl: string;
  onReady: (preview: RoomPreview, source: string, wantPhone: boolean) => void;
  loading: boolean;
  onLoading: (value: boolean) => void;
}) {
  const [ready, setReady] = useState(false);
  const [input, setInput] = useState("");
  const [authorized, authorize] = useState(false);
  const [captcha, setCaptcha] = useState<string | null>(null);
  const [reset, refresh] = useState(0);
  const [error, setError] = useState("");
  const request = useRef<AbortController>();
  useEffect(() => {
    setReady(true);
    return () => request.current?.abort();
  }, []);
  const disabled =
    !ready ||
    loading ||
    (!!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && !captcha);
  const listing = LISTING_IMPORT && looksLikeListing(input);
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (request.current) return;
    const wantPhone =
      (event.nativeEvent as SubmitEvent).submitter?.getAttribute("value") ===
      "phone";
    setError("");
    try {
      const source = guideSource(input);
      if (listing && !authorized)
        throw Error(
          "Confirm you can use the listing, or enter the rental address instead.",
        );
      const controller = new AbortController();
      request.current = controller;
      onLoading(true);
      const timer = setTimeout(() => controller.abort(), 155000);
      try {
        const res = await fetch("/api/room-preview", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            source,
            authorized,
            turnstile_token: captcha,
          }),
          signal: controller.signal,
        });
        const result = await res.json().catch(() => null);
        if (!res.ok || !result?.tv)
          throw Error(
            result?.error ||
              "We couldn’t load the preview. Check your address and try again.",
          );
        onReady(result, source, wantPhone);
      } finally {
        clearTimeout(timer);
        request.current = undefined;
        onLoading(false);
        setCaptcha(null);
        refresh((n) => n + 1);
      }
    } catch (err) {
      setError(
        err instanceof Error && err.name !== "AbortError"
          ? err.message
          : "The preview took too long. Try again with a street address and city.",
      );
    }
  }
  return (
    <form className={styles.form} onSubmit={submit} data-ph-mask>
      <div className={styles.search}>
        <MapPin aria-hidden="true" />
        <input
          id="rental-source"
          aria-label={
            LISTING_IMPORT ? "Airbnb link or rental address" : "Rental address"
          }
          placeholder={
            LISTING_IMPORT
              ? "Airbnb link or rental address"
              : "Street address and city"
          }
          autoComplete="off"
          required
          maxLength={2048}
          value={input}
          readOnly={!ready || loading}
          onChange={(e) => {
            setInput(e.target.value);
            authorize(false);
            setError("");
          }}
        />
        <button className={styles.action} disabled={disabled} type="submit">
          {loading ? "Building preview…" : "Preview my TV"} <ArrowRight />
        </button>
      </div>
      {listing && (
        <label>
          <input
            type="checkbox"
            disabled={loading}
            checked={authorized}
            onChange={(e) => {
              authorize(e.target.checked);
              setError("");
            }}
          />
          I manage this property and have permission to use its photos and text.
        </label>
      )}
      <TurnstileWidget onToken={setCaptcha} resetKey={reset} />
      {error && <p role="alert">{error}</p>}
      <div className={styles.options}>
        {input.trim() ? (
          <button type="submit" value="phone" disabled={disabled}>
            <Smartphone /> Try the phone guide
          </button>
        ) : (
          <a href={phoneUrl}>
            <Smartphone /> Try the phone guide
          </a>
        )}
        <a href="#pricing">How hosts earn</a>
      </div>
    </form>
  );
}
