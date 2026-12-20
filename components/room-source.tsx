"use client";
import { useState, useRef, useEffect, type FormEvent } from "react";
import { ArrowRight, MapPin, Smartphone } from "lucide-react";
import {
  guideSource,
  LISTING_IMPORT,
  looksLikeListing,
} from "@/lib/guest-guide-start";
import type { RoomPreview } from "@/lib/room-preview";
import { stagingGuest } from "@/lib/room-preview";
import { TurnstileWidget } from "./turnstile-widget";
import { ListingPermission } from "./listing-permission";
import styles from "./host-room-hero.module.css";

export function RoomSource({
  embedded = false,
  phoneUrl,
  onReady,
  loading,
  onLoading,
}: {
  embedded?: boolean;
  phoneUrl?: string;
  onReady: (preview: RoomPreview, source: string, wantPhone: boolean) => void;
  loading: boolean;
  onLoading: (value: boolean) => void;
}) {
  const nearby = !embedded && phoneUrl === undefined;
  const [verify, setVerify] = useState(!nearby);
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
  const field = useRef<HTMLInputElement>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [available, setAvailable] = useState<boolean | null>(null);
  const [addressOnly, setAddressOnly] = useState(false);
  const listing = !nearby && LISTING_IMPORT && looksLikeListing(input);
  // Validate the link locally. The availability check never sends it anywhere.
  let validListing = false;
  if (listing) {
    try {
      guideSource(input);
      validListing = true;
    } catch {
      /* Show the validation message on submit. */
    }
  }
  useEffect(() => {
    if (!validListing) {
      setAvailable(null);
      return;
    }
    const abort = new AbortController();
    async function check() {
      try {
        const status = await fetch("/api/room-preview?check=listing", {
          cache: "no-store",
          signal: abort.signal,
        });
        const result = await status.json();
        if (!abort.signal.aborted)
          setAvailable(status.ok && result.available === true);
      } catch {
        if (!abort.signal.aborted) setAvailable(false);
      }
    }
    void check();
    return () => abort.abort();
  }, [validListing, refreshKey]);
  useEffect(() => {
    if (!validListing || available !== false) return;
    const timer = window.setTimeout(() => {
      setAvailable(null);
      setRefreshKey((k) => k + 1);
    }, 65000);
    return () => clearTimeout(timer);
  }, [validListing, available]);
  const checking = validListing && available === null;
  const paused = validListing && available === false;
  const disabled =
    !ready ||
    loading ||
    (!!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && !captcha);
  function useAddress() {
    setInput("");
    authorize(false);
    setError("");
    setAddressOnly(true);
    field.current?.focus();
  }
  async function submit(event: FormEvent) {
    event.preventDefault();
    const action = (event.nativeEvent as SubmitEvent).submitter?.getAttribute(
      "value",
    );
    if (request.current || !ready || loading || checking) return;
    const example = stagingGuest && paused && action === "example";
    if (paused && !example) {
      useAddress();
      return;
    }
    if (disabled) return;
    const wantPhone = action === "phone";
    setError("");
    try {
      if (nearby && looksLikeListing(input))
        throw Error(
          "Enter a street address and city here, or use your Airbnb link at the top of the page.",
        );
      const source = guideSource(
        example ? "119 1/2 W Main St, Charlottesville, VA 22902, USA" : input,
      );
      if (listing && !example && !authorized)
        throw Error(
          "Confirm you can use the listing, or enter the rental address instead.",
        );
      if (example) {
        setInput(source);
        authorize(false);
      }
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
            authorized: !example && authorized,
            turnstile_token: captcha,
          }),
          signal: controller.signal,
        });
        const result = await res.json().catch(() => null);
        if (listing && !example && result?.listingPaused) {
          setAvailable(false);
          authorize(false);
          return;
        }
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
    <form
      className={styles.form}
      data-nearby={nearby || undefined}
      onSubmit={submit}
      data-ph-mask
    >
      <div className={styles.search}>
        <MapPin aria-hidden="true" />
        <input
          ref={field}
          id={nearby ? "nearby-address" : "rental-source"}
          aria-label={
            nearby
              ? "Street address and city"
              : LISTING_IMPORT
                ? "Airbnb link or rental address"
                : "Rental address"
          }
          placeholder={
            !nearby && LISTING_IMPORT && !addressOnly
              ? "Airbnb link or rental address"
              : "Street address and city"
          }
          autoComplete="off"
          required
          maxLength={nearby ? 200 : 2048}
          value={input}
          readOnly={!ready || loading}
          onFocus={() => setVerify(true)}
          onChange={(e) => {
            setVerify(true);
            setInput(e.target.value);
            setAddressOnly(false);
            authorize(false);
            setError("");
          }}
        />
        <button
          className={styles.action}
          disabled={checking || (paused ? loading : disabled)}
          type="submit"
        >
          {loading
            ? nearby
              ? "Finding places…"
              : "Building preview…"
            : checking
              ? "Checking…"
              : paused
                ? "Use an address"
                : nearby
                  ? "Find places"
                  : embedded ? "Find my rental" : "Preview my TV"}{" "}
          <ArrowRight />
        </button>
      </div>
      {paused && (
        <div className={styles.paused} role="status">
          <p>
            Airbnb imports are temporarily paused. Enter a street address and
            city to see nearby places and a local landmark on your TV.
          </p>
          {stagingGuest && (
            <button type="submit" value="example" disabled={disabled}>
              Try the Charlottesville example <ArrowRight />
            </button>
          )}
        </div>
      )}
      {validListing && available && (
        <div className={styles.permissionRow}>
          <ListingPermission
            disabled={loading}
            checked={authorized}
            onChange={(value) => {
              authorize(value);
              setError("");
            }}
          />
        </div>
      )}
      {verify && (
        <TurnstileWidget
          appearance="interaction-only"
          onToken={setCaptcha}
          resetKey={reset}
        />
      )}
      {error && <p role="alert">{error}</p>}
      {phoneUrl && (
        <div className={styles.options}>
          {input.trim() && !paused && !checking ? (
            <button type="submit" value="phone" disabled={disabled}>
              <Smartphone /> Try the phone guide
            </button>
          ) : (
            <a href={phoneUrl}>
              <Smartphone />{" "}
              {paused || checking
                ? "Try the sample guide"
                : "Try the phone guide"}
            </a>
          )}
          <a href="#pricing">How hosts earn</a>
        </div>
      )}
    </form>
  );
}
