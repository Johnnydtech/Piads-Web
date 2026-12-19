"use client";

import { guideSource, takeGuideSource } from "@/lib/guest-guide-start";

import { trackOffer } from '@/lib/use-case-tracking';
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import LocalFavoriteSearch from "@/components/LocalFavoriteSearch";
import LocalFavoritesGallery from "@/components/LocalFavoritesGallery";
import GeneratorAccess, { generatorRequest } from "./GeneratorAccess";
import FocusedGuide from "./FocusedGuide";
import GuidePreviewPanel from "./GuidePreviewPanel";
import { GuestPanelPicker, type GuestPanelStyle } from "@/components/GuestPanelPicker";
import { GuestTVSample } from "@/components/home-guide-preview";
import GuideSplash from "./GuideSplash";
import * as Dialog from "@radix-ui/react-dialog";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Download,
  FileText,
  ImagePlus,
  Loader2,
  Lock,
  MapPin,
  Mail,
  Monitor,
  RotateCcw,
  Sparkles,
  Star,
  X,
  ZoomIn,
} from "lucide-react";
import {
  WelcomeScreen,
  type WelcomePick,
  type WelcomeScreenData,
} from "@/components/welcome-screen";
import { TurnstileWidget } from "@/components/turnstile-widget";
import { track, trackCta } from "@/lib/analytics";
import { hostSignupUrl } from "@/lib/signup-links";
import { parseWelcomeHandoff } from "@/lib/welcome-handoff";
import {
  GENERATOR_PATH,
  RESULT_PATH,
  readDraft,
  saveDraft,
  persistentImage,
  type Generated,
  type GuideDraft,
} from "./draft";
import {
  BOOK_THEMES,
  availableKitPages,
  guideReview,
  type BookTheme,
  type PaperSize,
  CHECKOUT_STEPS,
  DEFAULT_KIT,
  HOUSE_RULES,
  KIT_PAGES,
  PAGE_H,
  PAGE_W,
  buildKitPdf,
  guestMessages,
  type KitData,
  type KitDetails,
} from "./kit";
import styles from "./generator.module.css";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "https://api.piads.co"
).replace(/\/$/, "");
const APP_URL = (
  process.env.NEXT_PUBLIC_APP_URL || "https://app.piads.co"
).replace(/\/$/, "");
// The Guest receiver is currently deployed only on the staging pair.
const GUEST_HANDOFF = process.env.NEXT_PUBLIC_SITE_URL === "https://piads-host-staging.vercel.app"
  && process.env.NEXT_PUBLIC_GUEST_URL === "https://piads-guest-staging.vercel.app/";
const ACCOUNT_URL = GUEST_HANDOFF ? process.env.NEXT_PUBLIC_GUEST_URL! : APP_URL;
const NEEDS_CAPTCHA = !!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
const DEFAULT_MESSAGE =
  "Make yourself at home. Explore these places nearby during your stay.";
const DEFAULT_CHECKOUT =
  "Thank you for staying with us. Please check your booking for checkout instructions.";
function phoneValid(raw: string) {
  const digits = raw.replace(/\D/g, "");
  return raw.trim().startsWith("+")
    ? digits.length >= 8 && digits.length <= 15
    : digits.length === 10 || (digits.length === 11 && digits.startsWith("1"));
}
function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <label className={styles.field}>
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}
function errorMessage(body: any) {
  return (
    body?.detail?.message ||
    body?.error?.message ||
    "Something went wrong. Please try again."
  );
}

export function WelcomeBookGenerator({
  workspace = false,
}: {
  workspace?: boolean;
}) {
  const router = useRouter();
  const [loaded, setLoaded] = useState(false);
  const [requestEmail, setRequestEmail] = useState("");
  const [deliveryHasPhone, setDeliveryHasPhone] = useState(false);
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [autoRequestEmail, setAutoRequestEmail] = useState(false);
  const [address, setAddress] = useState("");
  const [listingAuthorized, setListingAuthorized] = useState(false);
  const [result, setResult] = useState<Generated | null>(null);
  const [createdAt, setCreatedAt] = useState(0);
  const [picks, setPicks] = useState<WelcomePick[]>([]);
  const [guestName, setGuestName] = useState("");
  const [propertyName, setPropertyName] = useState("");
  const [message, setMessage] = useState(DEFAULT_MESSAGE);
  const [checkout, setCheckout] = useState(DEFAULT_CHECKOUT);
  const [photo, setPhoto] = useState<string | null>(null);
  const [neutralBackground, setNeutralBackground] = useState(false);
  const [kit, setKit] = useState<KitDetails>({
    ...DEFAULT_KIT,
    rules: [],
    checkoutSteps: [],
  });
  const [panelStyle, setPanelStyle] = useState<GuestPanelStyle>("glass");
  const [bookTheme, setBookTheme] = useState<BookTheme>("forest");
  const [paperSize, setPaperSize] = useState<PaperSize>("letter");
  const [excludedPages, setExcludedPages] = useState<string[]>([]);
  const [step, setStep] = useState(5);
  const [propertySection, setPropertySection] = useState(0);
  const [guestSection, setGuestSection] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [captchaReset, setCaptchaReset] = useState(0);
  const [deliveryToken, setDeliveryToken] = useState("");
  const [deliveryEmail, setDeliveryEmail] = useState("");
  const [pendingAction, setPendingAction] = useState<"art" | "kit" | "png" | "transfer" | null>(null);
  const [artwork, setArtwork] = useState<string | null>(null);
  const [useArtwork, setUseArtwork] = useState(true);
  const [artDescription, setArtDescription] = useState("");
  const [artBusy, setArtBusy] = useState(false);
  const [deliverySent, setDeliverySent] = useState(false);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [contactState, setContactState] = useState<
    "idle" | "sending" | "saved" | "error"
  >("idle");
  const [contactError, setContactError] = useState("");
  const [exportKind, setExportKind] = useState<"kit" | "png" | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [previewPage, setPreviewPage] = useState<number | null>(null);
  const [handoffState, setHandoffState] = useState<"idle" | "waiting" | "sent">(
    "idle",
  );
  const stageRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const handoffWindow = useRef<Window | null>(null);
  const [draftStatus, setDraftStatus] = useState<"saved" | "saving" | "failed">("saved");
  const handoffCleanup = useRef<(() => void) | null>(null);
  const onToken = useCallback((value: string | null) => setToken(value), []);

  useEffect(() => {
    let cancelled = false;
    void readDraft().then((draft) => {
      if (cancelled) return;
      if (draft) {
        setResult(draft.result); setCreatedAt(draft.createdAt); setPicks(draft.picks);
        setGuestName(draft.guestName); setPropertyName(draft.propertyName);
        setMessage(draft.message); setCheckout(draft.checkout);
        setNeutralBackground(draft.neutralBackground); setAddress(draft.result.location.formatted_address);
        if (draft.kit) setKit(draft.kit);
        setPhoto(draft.photo || null); setArtwork(draft.artwork || null);
        setUseArtwork(draft.useArtwork ?? true); setArtDescription(draft.artDescription || "");
        setPanelStyle(draft.panelStyle === "modern" ? "modern" : "glass");
        setBookTheme(draft.bookTheme || "forest"); setPaperSize(draft.paperSize || "letter");
        setExcludedPages(draft.excludedPages || []); setStep(draft.step ?? 5);
        setPropertySection(draft.propertySection ?? 0); setGuestSection(draft.guestSection ?? 0);
        setDeliveryToken(draft.deliveryToken || ""); setDeliveryEmail(draft.deliveryEmail || "");
        setMarketingOptIn(draft.marketingOptIn === true);
        setRequestEmail(draft.deliveryEmail || ""); setDeliveryHasPhone(draft.deliveryHasPhone ?? false);
        if (workspace && draft.requestDelivery) { setPendingAction("kit"); setAutoRequestEmail(true); }
      }
      if (!workspace) {
        const source = takeGuideSource();
        if (source) {
          setAddress(source);
          setListingAuthorized(false);
        }
        const params = new URLSearchParams(window.location.search);
        const panel = params.get("panel");
        const theme = params.get("theme");
        if (panel === "glass" || panel === "modern") setPanelStyle(panel);
        if (theme === "forest" || theme === "coast" || theme === "clay") setBookTheme(theme);
      }
      setLoaded(true);
    });
    return () => { cancelled = true; };
  }, [workspace]);
  useEffect(() => {
    if (!workspace || !loaded || !result) return;
    let cancelled = false;
    setDraftStatus("saving");
    const timer = window.setTimeout(() => {
      void saveDraft({ version: 3, createdAt, result, guestName, propertyName, message, checkout, picks,
        neutralBackground, kit, photo, artwork, useArtwork, artDescription, bookTheme, panelStyle, paperSize,
        excludedPages, step, propertySection, guestSection, deliveryToken, deliveryEmail, deliveryHasPhone, marketingOptIn,
      }).then(saved => { if (!cancelled) setDraftStatus(saved ? "saved" : "failed"); });
    }, 200);
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [workspace, loaded, result, createdAt, guestName, propertyName, message, checkout, picks,
      neutralBackground, kit, photo, artwork, useArtwork, artDescription, bookTheme, panelStyle, paperSize,
      excludedPages, step, propertySection, guestSection, deliveryToken, deliveryEmail, deliveryHasPhone, marketingOptIn]);
  useEffect(() => {
    if (draftStatus === "saved") return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [draftStatus]);
  useEffect(
    () => () => {
      if (photo) URL.revokeObjectURL(photo);
    },
    [photo],
  );
  useEffect(() => () => handoffCleanup.current?.(), []);

  function goStep(next: number) {
    setStep(next);
    if (next === 0 || next === 1) setHandoffState("idle");
    setError("");
    track("welcome_generator_step_viewed", { step: next + 1 });
    requestAnimationFrame(() => {
      headingRef.current?.focus({ preventScroll: true });
      headingRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  }
  async function generate(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    let source: string;
    try {
      source = guideSource(address);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Check your rental address.");
      return;
    }
    if (NEEDS_CAPTCHA && !token) {
      setError("Please complete the quick check below.");
      return;
    }
    setBusy(true);
    setError("");
    track("welcome_generator_submitted");
    trackOffer("use_case_offer_started", "short-term-rentals");
    try {
      const res = await fetch(`${API_URL}/api/v1/guests/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(150000),
        body: JSON.stringify({
          address: source,
          listing_authorized: listingAuthorized,
          turnstile_token: token,
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(errorMessage(body));
      const data: Generated = body.data;
      if (!data?.location?.formatted_address || !Array.isArray(data.picks))
        throw new Error("We couldn’t prepare this address. Please try again.");
      const draft: GuideDraft = {
        version: 3,
        createdAt: Date.now(),
        result: data,
        guestName: "",
        propertyName: data.listing?.title || (data.location.city
          ? `Your stay in ${data.location.city}`
          : "Your rental"),
        photo: data.listing?.photos[0]?.url || null,
        message: DEFAULT_MESSAGE,
        checkout: DEFAULT_CHECKOUT,
        picks: data.picks,
        neutralBackground: false,
        bookTheme, panelStyle, marketingOptIn, step: 5, deliveryEmail: requestEmail.trim(), requestDelivery: true,
        kit: { ...DEFAULT_KIT, hostContact: "Message your host through your booking app.",
          arrival: "Check your booking messages for arrival instructions and access details.",
          customRules: data.listing?.rules.join("\n") || "" },
      };
      if (!(await saveDraft(draft)))
        throw new Error(
          "Allow browser storage for this site so we can open your guide. Your address stays out of the URL.",
        );
      track("welcome_generator_generated", { picks: data.picks.length });
      router.push(RESULT_PATH);
    } catch (err) {
      setError(
        err instanceof Error && err.name !== "TimeoutError"
          ? err.message
          : "This is taking longer than expected. Please try again.",
      );
      track("welcome_generator_failed");
    } finally {
      setBusy(false);
      setToken(null);
      setCaptchaReset((n) => n + 1);
    }
  }
  async function onPhoto(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!PHOTO_TYPES.includes(file.type) || file.size > 20 * 1024 * 1024) {
      setPhotoError("Choose a JPG, PNG or WebP photo under 20 MB.");
      return;
    }
    try {
      setPhoto(await persistentImage(file));
      setPhotoError("");
      track("welcome_generator_photo_added");
    } catch {
      setPhotoError(
        "That photo couldn’t be opened. Please choose another image.",
      );
    }
  }
  function toggle(list: "rules" | "checkoutSteps", item: string) {
    setKit((k) => ({
      ...k,
      [list]: k[list].includes(item)
        ? k[list].filter((x) => x !== item)
        : [...k[list], item],
    }));
  }
  const screen: WelcomeScreenData = {
    guest_panel_style: panelStyle,
    guest_name: guestName.trim(),
    property_name: propertyName.trim(),
    welcome_message: message.trim(),
    checkout_text: checkout.trim(),
    background_url:
      (useArtwork && artwork) || photo || (neutralBackground ? null : (result?.background_url ?? null)),
    picks,
    utc_offset_minutes: result?.utc_offset_minutes,
    weather: result?.weather,
  };
  const kitData: KitData = {
    propertyName: propertyName.trim(),
    address: result?.listing ? kit.propertyAddress?.trim() : (result?.location.formatted_address || address),
    listing: result?.listing,
    photo: (useArtwork && artwork) || photo,
    artwork: useArtwork ? artwork : null,
    theme: bookTheme,
    message: message.trim(),
    checkout: checkout.trim(),
    city: result?.location.city || "",
    picks,
    details: { ...kit, wifiName: kit.wifiName, wifiPassword: kit.wifiPassword },
  };
  const availablePages = availableKitPages(kitData);
  const selectedPages = availablePages.filter(
    (p) => !excludedPages.includes(p.key),
  );
  const review = guideReview(kitData);
  const removed = (result?.picks || []).filter(
    (p) => !picks.some((selected) => selected.place_id === p.place_id),
  );
  async function createArtwork(verifiedToken = deliveryToken) {
    if (!verifiedToken || (verifiedToken === deliveryToken && !deliveryHasPhone)) { setPendingAction("art"); return; }
    if (artBusy) return;
    setArtBusy(true); setError("");
    try {
      const form = new FormData();
      form.append("theme", bookTheme);
      form.append("city", result?.location.city || "");
      form.append("description", artDescription);
      if (photo) form.append("photo", await (await fetch(photo)).blob(), "property.jpg");
      const data = await generatorRequest("artwork", { method: "POST", headers: { Authorization: `Bearer ${verifiedToken}` }, body: form });
      setArtwork(await persistentImage(await (await fetch(data.url)).blob())); setUseArtwork(true); setBookTheme(data.theme);
      track("welcome_generator_art_created");
    } catch (cause) { if ((cause as {status?: number})?.status === 401) setDeliveryToken(""); setError(cause instanceof Error ? cause.message : "We couldn’t create the artwork."); }
    finally { setArtBusy(false); }
  }
  async function download(kind: "kit" | "png", verifiedToken = deliveryToken) {
    if (!verifiedToken) { setPendingAction(kind); return; }
    if (exportKind) return;
    setExportKind(kind); setError(""); setDeliverySent(false);
    try {
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      await document.fonts.ready;
      const stage = stageRef.current;
      if (!stage) throw new Error("Missing export");
      let blob: Blob;
      if (kind === "kit") blob = await buildKitPdf(Array.from(stage.children) as HTMLElement[], {
        paper: paperSize, title: `${propertyName || "Your stay"} | Guest welcome book`,
      });
      else {
        await Promise.all(Array.from(stage.querySelectorAll("img")).map(img => img.decode().catch(() => undefined)));
        const { toPng } = await import("html-to-image");
        blob = await (await fetch(await toPng(stage, { includeQueryParams: true, width: 1920, height: 1080, pixelRatio: 1, backgroundColor: "#17130F" }))).blob();
      }
      const form = new FormData(); form.append("kind", kind);
      form.append("file", blob, kind === "kit" ? "guest-book.pdf" : "welcome-screen.png");
      await generatorRequest("delivery", { method: "POST", headers: { Authorization: `Bearer ${verifiedToken}` }, body: form });
      setDeliverySent(true);
      track("welcome_generator_download_emailed", { kind, picks: picks.length });
      trackOffer("use_case_offer_download", "short-term-rentals", {format: kind, delivery: "email"});
    } catch (cause) { if ((cause as {status?: number})?.status === 401) setDeliveryToken(""); setError(cause instanceof Error ? cause.message : "We couldn’t email the download. Your edits are still here."); }
    finally { setExportKind(null); }
  }
  async function submitContact(event: React.FormEvent) {
    event.preventDefault();
    if (contactState === "sending") return;
    const e = email.trim(),
      p = phone.trim();
    if (!e && !p) {
      setContactError(
        "Add an email or phone number so we can help you. This help request is separate from your download.",
      );
      return;
    }
    if (e && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) {
      setContactError("Please check your email address.");
      return;
    }
    if (p && !phoneValid(p)) {
      setContactError(
        "Include your area code, or use + and your country code.",
      );
      return;
    }
    if (NEEDS_CAPTCHA && !token) {
      setContactError("Please complete the quick check below.");
      return;
    }
    setContactState("sending");
    setContactError("");
    try {
      const res = await fetch(`${API_URL}/api/v1/guests/generator-leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(15000),
        body: JSON.stringify({
          email: e || null,
          phone: p || null,
          city: result?.location.city || null,
          picks: picks.length,
          intent: "setup_help",
          turnstile_token: token,
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok || body?.data?.recorded !== true)
        throw new Error("not recorded");
      setContactState("saved");
      track("welcome_generator_lead", { shared_email: !!e, shared_phone: !!p });
    } catch {
      setContactState("error");
      setContactError(
        "We couldn’t save your request. Please try again, or email yohanes@piads.co. You can still download your guide.",
      );
    } finally {
      setToken(null);
      setCaptchaReset((n) => n + 1);
    }
  }
  async function connectTv(verifiedToken = deliveryToken) {
    if (!result || handoffState === "waiting") return;
    if (
      handoffState === "sent" &&
      handoffWindow.current &&
      !handoffWindow.current.closed
    ) {
      handoffWindow.current.focus();
      return;
    }
    if (!GUEST_HANDOFF && result.listing && !kit.propertyAddress?.trim()) {
      setPropertySection(0);
      goStep(0);
      setError("Add your exact property address in Your property before connecting this guide to a TV.");
      return;
    }
    if (!verifiedToken) { setPendingAction("transfer"); return; }
    handoffCleanup.current?.();
    setError("");
    const draft = parseWelcomeHandoff({
      version: 1,
      guideStyle:
        bookTheme === "coast"
          ? "postcard"
          : bookTheme === "clay"
            ? "journal"
            : "illustrated",
      createdAt: Date.now(),
      address: result.listing ? kit.propertyAddress?.trim() || result.location.formatted_address : result.location.formatted_address,
      propertyName: propertyName.trim(),
      guestName: guestName.trim(),
      message: message.trim(),
      checkout: checkout.trim(),
      picks: picks.map((p) => ({
        place_id: p.place_id,
        name: p.name,
        blurb: p.blurb || "",
      })),
    });
    if (!draft) {
      setError("Please check your property details before continuing.");
      return;
    }
    const popup = window.open("about:blank", "_blank");
    if (!popup) { setError("Allow a new tab for PiAds, then select Continue again. Your guide is still here."); return; }
    setHandoffState("waiting");
    try {
      const notes = [
        kit.hostName && `Your host: ${kit.hostName}`, kit.hostContact && `Contact: ${kit.hostContact}`,
        kit.checkIn && `Check-in: ${kit.checkIn}`, kit.arrival && `Arrival: ${kit.arrival}`,
        kit.parking && `Parking: ${kit.parking}`, kit.homeTips && `House essentials: ${kit.homeTips}`,
        kit.safety && `Safety: ${kit.safety}`,
        ...kit.rules.map(rule => `House rule: ${rule}`), kit.customRules && `House rules: ${kit.customRules}`,
        ...kit.checkoutSteps.map(item => `Before checkout: ${item}`), kit.customCheckout && `Checkout: ${kit.customCheckout}`,
      ].filter(Boolean);
      const selectedImage = useArtwork && artwork ? artwork : photo;
      let landmark: string | undefined;
      if (GUEST_HANDOFF && !selectedImage && !neutralBackground && result.background_url) {
        const url = new URL(result.background_url, API_URL);
        const resource = url.searchParams.get("name") ?? "";
        if (url.origin === API_URL && url.pathname === "/api/v1/places/photo" &&
            resource.length <= 1600 && /^places\/[A-Za-z0-9_-]+\/photos\/[A-Za-z0-9_-]+$/.test(resource)) {
          landmark = resource;
        }
      }
      const form = new FormData();
      form.append("draft", JSON.stringify({ guest_panel_style: panelStyle, guide_style: draft.guideStyle, guest_name: draft.guestName,
        welcome_message: draft.message, checkout_text: draft.checkout, picks: draft.picks,
        wifi_ssid: kit.wifiName, wifi_password: kit.wifiPassword,
        wifi_security: kit.wifiPassword ? "WPA" : "nopass", house_notes: notes, landmark_photo: landmark }));
      if (selectedImage) {
        const image = await fetch(selectedImage, { signal: AbortSignal.timeout(15000) });
        if (!image.ok) throw new Error("We couldn’t load your photo. Replace it in Design and try again.");
        form.append("image", await image.blob(), "guide-artwork.jpg");
      }
      const transfer = await generatorRequest("transfer", { method: "POST", headers: { Authorization: `Bearer ${verifiedToken}` }, body: form });
      draft.importToken = transfer.token;
    } catch (err) {
      popup.close(); setHandoffState("idle");
      setError(err instanceof Error ? err.message : "We couldn’t import your guide. Please try again.");
      return;
    }
    const handoff = GUEST_HANDOFF ? {
      importToken: draft.importToken, propertyName: draft.propertyName, createdAt: draft.createdAt,
    } : draft;
    const app = new URL(ACCOUNT_URL);
    const nonce = crypto.randomUUID();
    const url = new URL("/welcome-import", app);
    url.searchParams.set("source", window.location.origin);
    url.searchParams.set("request", nonce);
    popup.location.replace(url.toString());
    handoffWindow.current = popup;
    setHandoffState("waiting");
    const timeout = window.setTimeout(() => {
      cleanup();
      setHandoffState("idle");
      setError(
        "The app didn’t receive your guide. Keep this page open and try again.",
      );
    }, 30000);
    function receive(event: MessageEvent) {
      if (
        event.origin !== app.origin ||
        event.source !== popup ||
        event.data?.request !== nonce
      )
        return;
      if (event.data.type === "piads:welcome-ready")
        popup!.postMessage(
          { type: "piads:welcome-draft", request: nonce, draft: handoff },
          app.origin,
        );
      if (event.data.type === "piads:welcome-saved") {
        cleanup();
        setHandoffState("sent");
        trackCta("Continue with my guide", "welcome-generator", {
          picks: picks.length,
        });
      }
      if (event.data.type === "piads:welcome-error") {
        cleanup();
        setHandoffState("idle");
        setError(
          "The app couldn’t save your guide in this browser. Allow browser storage and try again.",
        );
      }
    }
    function cleanup() {
      window.clearTimeout(timeout);
      window.removeEventListener("message", receive);
      handoffCleanup.current = null;
    }
    window.addEventListener("message", receive);
    handoffCleanup.current = cleanup;
  }

  if (!workspace) return <>
    <GuideSplash marketingOptIn={marketingOptIn} onMarketingOptIn={setMarketingOptIn} address={address} email={requestEmail} theme={bookTheme}
    listingAuthorized={listingAuthorized} onListingAuthorized={setListingAuthorized}
    onAddress={value => { setAddress(value); setListingAuthorized(false); }} onEmail={setRequestEmail} onTheme={setBookTheme} busy={busy} error={error}
    onSubmit={generate} onToken={onToken} captchaReset={captchaReset} />
    <section id="sample-books" aria-labelledby="tv-sample-title" className={styles.tvSample}>
      <GuestTVSample style={bookTheme} panelStyle={panelStyle} onPanelChange={setPanelStyle} />
    </section>
  </>;

  if (!loaded)
    return (
      <section className={styles.empty}>
        <Loader2 className={styles.spin} />
        <p role="status">Opening your guide…</p>
      </section>
    );
  if (!result)
    return (
      <section className={styles.empty}>
        <MapPin size={32} />
        <h1>Let’s start with your address</h1>
        <p>
          Your guide is kept in this browser tab for 24 hours. Create a new one
          to continue.
        </p>
        <Link href={GENERATOR_PATH} className={styles.primary}>
          Create Free with Piads <ArrowRight size={18} />
        </Link>
      </section>
    );

  return (
    <>
      <section
        className={styles.workspace}
        aria-label="Welcome guide workspace"
      >
        <div className={styles.workspaceHead}>
          <Link href={GENERATOR_PATH} className={styles.textButton}>
            <ArrowLeft size={16} /> Change address
          </Link>
          <span className={styles.privacyNote}>
            <Lock size={12} /> Free to edit · email your download
          </span>
        </div>
        {step !== 5 && <div className={styles.quickEditNav}>
          <button type="button" className={styles.secondary} disabled={artBusy || !!exportKind} onClick={() => goStep(5)}><ArrowLeft size={16}/> Back to my guide</button>
          <nav aria-label="Optional guide edits">
            {[{id:4,label:"Design"},{id:0,label:"Local places"},{id:1,label:"House details"},{id:2,label:"Download options"},{id:3,label:"Connect TV"}].map(item =>
              <button type="button" key={item.id} aria-current={step === item.id ? "page" : undefined} disabled={artBusy || !!exportKind} onClick={() => goStep(item.id)}>{item.label}</button>)}
          </nav>
        </div>}
        <h1 ref={headingRef} tabIndex={-1} className={styles.stepHeading}>
          {({ 5: "Your welcome guide is ready", 4: "Make the design yours", 0: "A welcome that feels like your place", 1: "The details guests need", 2: "Your guide, ready to share", 3: "Connect your TV" } as Record<number, string>)[step]}
        </h1>
        <p className={styles.stepDescription}>
          {step === 5 ? "Review your local picks, email yourself the free PDF or put your guide on a TV."
            : step === 4 ? "Change the style or add your own artwork. Your guide is already created."
            : step === 2 ? "Review your guide, then we’ll email you a private download link. No account needed."
            : step === 3 ? "Bring your welcome to your TV with PiAds."
            : "Add what you know now. You can move back and forth without losing your edits."}
        </p>
        {error && (
          <p role="alert" className={styles.error}>
            {error}
          </p>
        )}
        {step === 5 && <>
          <div className={styles.quickResultActions}>
            <button type="button" className={styles.primary} disabled={!!exportKind} onClick={() => goStep(3)}>
              <Monitor size={18}/> Connect my TV <ArrowRight size={18}/>
            </button>
            <button type="button" className={styles.secondary} disabled={!!exportKind} onClick={() => download("kit")}>
              {exportKind === "kit" ? <Loader2 size={18} className={styles.spin}/> : <Mail size={18}/>}
              {exportKind === "kit" ? "Preparing & emailing your PDF…" : deliverySent ? "Email my guide again" : "Email my free guide"}
            </button>
            <button type="button" className={styles.secondary} disabled={!!exportKind} onClick={() => goStep(0)}>Make a change</button>
          </div>
          {deliverySent && <div className={styles.success} role="status"><Check size={20}/><div><strong>Your download link is on its way.</strong><p>Check {deliveryEmail}, including spam. Your private link works for 7 days.</p></div></div>}
          {result?.listing && <p role="status" style={{ fontSize: 14, lineHeight: 1.6, color: '#5e6660' }}>Imported from your Airbnb listing. Review the details before sharing. The map location is approximate; add your exact address, Wi-Fi and entry instructions yourself. {result.listing.warnings.join(' ')}</p>}
          <div className={styles.readyPages} aria-label="Your generated guide pages">
            {selectedPages.map(({key,label,Page}) => <article key={key}>
              <div className={styles.readyPage}><div style={{width:PAGE_W,height:PAGE_H,transform:"scale(.3)",transformOrigin:"top left"}}><Page data={kitData}/></div></div>
              <button className={styles.textButton} type="button" onClick={() => setPreviewPage(KIT_PAGES.findIndex(p => p.key === key))}>{label} <ZoomIn size={14}/></button>
            </article>)}
          </div>
          <p className={styles.privacyNote}>Check local recommendations before sharing. Wi-Fi, house rules and private arrival details are included only when you add them.</p>
          <div className={styles.quickExtras}>
            <button type="button" className={styles.textButton} onClick={() => goStep(1)}>Add Wi-Fi or house details</button>
            <button type="button" className={styles.textButton} onClick={() => goStep(4)}>Change design or add artwork</button>

          </div>
        </>}
        {step === 0 && (
          <div className={styles.editingWorkspace}>
            <GuidePreviewPanel
              className={styles.previewColumn}
              label="Preview your TV welcome"
            >
              <GuestPanelPicker value={panelStyle} onChange={setPanelStyle} />
              <div className={styles.tv}>
                <div className={styles.tvScreen}>
                  <WelcomeScreen data={screen} sampleGuideUrl={`https://www.piads.co/airbnb-welcome-book-generator/guest-demo?style=${bookTheme}`} />
                </div>
              </div>
              <p className={styles.tvCaption}>
                TV layout preview. The guide QR is a sample; your connected
                screen gets its own code.
              </p>
              <div className={styles.tip}>
                Your design and local favorites appear together here. You can change
                the artwork in the Design step at any time.
              </div>
            </GuidePreviewPanel>
            <aside className={styles.panel} aria-label="Welcome screen details">
              <FocusedGuide
                onDone={() => goStep(5)}
                doneLabel="Done editing"
                onBack={() => goStep(4)}
                activeSection={propertySection}
                onSectionChange={setPropertySection}
                sectionLabel="Your place & favorites"
                titles={[
                  "Your property",
                  "Welcome & checkout",
                  "Local suggestions",
                ]}
              >
                <div>
                  <Field label="Property name">
                    <input
                      value={propertyName}
                      maxLength={60}
                      onChange={(e) => setPropertyName(e.target.value)}
                    />
                  </Field>
                  {result.listing && <Field label="Exact property address (optional)" hint="Airbnb only shares an approximate area. Add the arrival address you want in your guide.">
                    <input value={kit.propertyAddress || ''} maxLength={200} onChange={e => setKit(current => ({...current, propertyAddress: e.target.value}))} />
                  </Field>}
                  <Field
                    label="Guest name (optional)"
                    hint="Leave blank for a welcome that works for every stay."
                  >
                    <input
                      value={guestName}
                      maxLength={40}
                      placeholder="e.g. Maya"
                      onChange={(e) => setGuestName(e.target.value)}
                    />
                  </Field>
                  {result.listing && <details className={styles.restore}>
                    <summary>Review imported property details</summary>
                    <Field label="Property description"><textarea rows={6} maxLength={16000} value={result.listing.description} onChange={e => setResult(current => current?.listing ? {...current, listing: {...current.listing, description: e.target.value}} : current)} /></Field>
                    <Field label="Amenities" hint="One per line. Remove anything guests cannot use during their stay."><textarea rows={5} value={result.listing.amenities.join('\n')} onChange={e => setResult(current => current?.listing ? {...current, listing: {...current.listing, amenities: e.target.value.split('\n').slice(0,64).map(item => item.slice(0,120))}} : current)} /></Field>
                  </details>}
                </div>
                <div>
                  <Field label="Welcome message">
                    <textarea
                      rows={3}
                      value={message}
                      maxLength={140}
                      onChange={(e) => setMessage(e.target.value)}
                    />
                  </Field>
                  <Field label="Checkout note">
                    <textarea
                      rows={3}
                      value={checkout}
                      maxLength={120}
                      onChange={(e) => setCheckout(e.target.value)}
                    />
                  </Field>
                </div>
                <div>
                  <p className={styles.privacyNote}>
                    Review these suggestions before sharing with guests. Hours
                    may change.
                  </p>
                  <LocalFavoriteSearch
                    address={result.location.formatted_address}
                    picks={picks}
                    onAdd={(pick) =>
                      setPicks((current) =>
                        current.length < 12 &&
                        !current.some(
                          (existing) => existing.place_id === pick.place_id,
                        )
                          ? [...current, pick]
                          : current,
                      )
                    }
                  />
                  <LocalFavoritesGallery
                    picks={picks}
                    onChangeTip={(id, blurb) =>
                      setPicks((current) =>
                        current.map((pick) =>
                          pick.place_id === id ? { ...pick, blurb } : pick,
                        ),
                      )
                    }
                    onRemove={(id) => {
                      setPicks((current) =>
                        current.filter((pick) => pick.place_id !== id),
                      );
                      track("welcome_generator_pick_removed");
                    }}
                  />
                  {removed.length > 0 && (
                    <details className={styles.restore}>
                      <summary>
                        Restore removed places ({removed.length})
                      </summary>
                      {removed.map((p) => (
                        <button
                          key={p.place_id}
                          type="button"
                          disabled={picks.length >= 12}
                          onClick={() =>
                            setPicks((current) =>
                              current.length < 12 &&
                              !current.some(
                                (pick) => pick.place_id === p.place_id,
                              )
                                ? [...current, p]
                                : current,
                            )
                          }
                        >
                          <RotateCcw size={14} /> {p.name}
                        </button>
                      ))}
                    </details>
                  )}
                </div>
              </FocusedGuide>
            </aside>
          </div>
        )}

        {step === 4 && (
          <div className={styles.designWorkspace}>
            <div className={styles.designPage} aria-label="Your cover preview">
              <div style={{width:PAGE_W,height:PAGE_H,transform:"scale(.42)",transformOrigin:"top left"}}>{(() => { const Cover = KIT_PAGES[0].Page; return <Cover data={kitData} />; })()}</div>
            </div>
            <div>
              <fieldset className={styles.stylePicker}>
                <legend>Choose your book’s style</legend>
                <div>
                  {BOOK_THEMES.map((theme) => (
                    <button
                      key={theme.key}
                      type="button"
                      aria-pressed={bookTheme === theme.key}
                      onClick={() => setBookTheme(theme.key)}
                      disabled={artBusy}
                    >
                      <span
                        style={{
                          background: theme.paper,
                          borderColor: theme.ink,
                          color: theme.ink,
                        }}
                      >
                        Aa
                      </span>
                      {theme.name}
                    </button>
                  ))}
                </div>
              </fieldset>
              <section className={styles.aiDesign} aria-label="AI design personalization">
                <span><Sparkles size={18} /> MADE FOR YOUR PROPERTY</span>
                <h3>Create your own artwork</h3>
                <p>Turn your property photo into artwork, or create a scene inspired by your location. Your selected style guides the colors and finish.</p>
                <Field label="What does your place feel like?" hint="Optional. No guest names, door codes or private details.">
                  <textarea rows={3} maxLength={500} value={artDescription} onChange={e => setArtDescription(e.target.value)} placeholder="A cozy cedar cabin, pine trees, warm light and sage-green interiors…" />
                </Field>
                <label className={styles.photoButton}>
                  <ImagePlus size={17} /> {photo ? "Change property photo" : "Add a property photo (optional)"}
                  <input type="file" accept={PHOTO_TYPES.join(",")} onChange={onPhoto} className="sr-only" disabled={artBusy} />
                </label>
                {photoError && <p role="alert" className={styles.error}>{photoError}</p>}
                {photo && <button className={styles.textButton} onClick={() => setPhoto(null)} type="button" disabled={artBusy}>Remove uploaded photo</button>}
                <small>{photo ? "Your uploaded photo will be sent to our AI image provider when you create artwork." : "Without a photo, artwork is inspired by your city and description."}</small>
                {artwork ? <><p role="status">Your AI artwork is ready. You can still change text and layout.</p><label><input type="checkbox" checked={useArtwork} onChange={e => setUseArtwork(e.target.checked)} /> Use my AI artwork on the cover and TV preview</label></> : <button className={styles.primary} type="button" disabled={artBusy} onClick={() => createArtwork()}>{artBusy ? <Loader2 size={18} className={styles.spin} /> : <Sparkles size={18} />}{artBusy ? "Creating your artwork…" : "Create my free AI artwork"}</button>}
                <small>One free artwork per verified email and phone. AI artwork is decorative; review it before sharing. Your guide text stays editable.</small>
              </section>
              <label className={styles.checkLabel}><input type="checkbox" checked={neutralBackground} onChange={e => setNeutralBackground(e.target.checked)} /> Use a neutral TV background when no artwork or photo is selected</label>
              <p className={styles.privacyNote}>{artwork && useArtwork ? "Your artwork is included. Next, add your property details and favorite local places." : "Your selected style is ready to use. Custom artwork is optional and requires email verification and a phone number."}</p>
              <button type="button" className={styles.primary} disabled={artBusy} onClick={() => goStep(5)}>Done editing <Check size={18} /></button>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className={styles.editingWorkspace}>
            <GuidePreviewPanel
              className={styles.bookPreview}
              label="Preview your book pages"
            >
              <div
                className={styles.pagePreviews}
                role="region"
                aria-label="Guest book page previews"
                tabIndex={0}
              >
                {availablePages.map(({ key, label, Page }) => (
                  <article key={key} className={styles.pagePreview}>
                    <div
                      className={styles.thumb}
                      style={{ width: 200, height: (PAGE_H * 200) / PAGE_W }}
                    >
                      <div
                        style={{
                          width: PAGE_W,
                          height: PAGE_H,
                          transform: `scale(${200 / PAGE_W})`,
                          transformOrigin: "top left",
                        }}
                      >
                        <Page data={kitData} />
                      </div>
                    </div>
                    <button
                      type="button"
                      className={styles.textButton}
                      onClick={() =>
                        setPreviewPage(
                          KIT_PAGES.findIndex((p) => p.key === key),
                        )
                      }
                      aria-label={`Preview ${label}`}
                    >
                      {label} <ZoomIn size={15} />
                    </button>
                  </article>
                ))}
              </div>
              <p className={styles.tvCaption}>
                Your guest book updates as you edit. House essentials and rules
                appear when you add them. Your AI artwork or uploaded property photo appears
                on the cover; suggested city photos are not included in the PDF.
              </p>
            </GuidePreviewPanel>
            <aside className={styles.panel} aria-label="Printable details">
              <p className={styles.privacyNote}>
                Your edits are encrypted in this tab. Emailed downloads are stored privately, and importing your guide requires signing in with your verified email. Guide details are not sent to HubSpot. Keep entry codes in your private booking messages.
              </p>
              <FocusedGuide
                onDone={() => goStep(5)}
                doneLabel="Done editing"
                onBack={() => goStep(0)}
                activeSection={guestSection}
                onSectionChange={setGuestSection}
                sectionLabel="Guest details"
                titles={[
                  "Your host",
                  "Arrival & parking",
                  "House essentials",
                  "Wi-Fi",
                  "House rules",
                  "Checkout",
                  "Custom notes",
                ]}
              >
                <div>
                  <Field label="Host name">
                    <input
                      value={kit.hostName}
                      maxLength={60}
                      placeholder="e.g. Alex & Sam"
                      onChange={(e) =>
                        setKit((k) => ({ ...k, hostName: e.target.value }))
                      }
                    />
                  </Field>
                  <Field label="How guests can contact you">
                    <input
                      value={kit.hostContact}
                      maxLength={100}
                      placeholder="e.g. Message us through your booking app"
                      onChange={(e) =>
                        setKit((k) => ({ ...k, hostContact: e.target.value }))
                      }
                    />
                  </Field>
                  <Field label="Check-in time">
                    <input
                      value={kit.checkIn}
                      maxLength={60}
                      placeholder="e.g. From 3 PM"
                      onChange={(e) =>
                        setKit((k) => ({ ...k, checkIn: e.target.value }))
                      }
                    />
                  </Field>
                </div>
                <div>
                  <Field label="Arrival instructions">
                    <textarea
                      value={kit.arrival}
                      rows={3}
                      maxLength={220}
                      placeholder="How to find the entrance and collect keys. Send access codes separately."
                      onChange={(e) =>
                        setKit((k) => ({ ...k, arrival: e.target.value }))
                      }
                    />
                  </Field>
                  <Field label="Parking & getting around">
                    <textarea
                      value={kit.parking}
                      rows={3}
                      maxLength={220}
                      placeholder="Where to park, any restrictions, or a useful transit stop."
                      onChange={(e) =>
                        setKit((k) => ({ ...k, parking: e.target.value }))
                      }
                    />
                  </Field>
                </div>
                <div>
                  <Field label="TV, heating, appliances & amenities">
                    <textarea
                      value={kit.homeTips}
                      rows={3}
                      maxLength={600}
                      placeholder="The useful things guests usually ask you about."
                      onChange={(e) =>
                        setKit((k) => ({ ...k, homeTips: e.target.value }))
                      }
                    />
                  </Field>
                  <Field
                    label="Safety information"
                    hint="Add only details you have checked for this property."
                  >
                    <textarea
                      value={kit.safety}
                      rows={3}
                      maxLength={400}
                      placeholder="Where guests can find first aid supplies, the fire extinguisher, and exit information."
                      onChange={(e) =>
                        setKit((k) => ({ ...k, safety: e.target.value }))
                      }
                    />
                  </Field>
                </div>
                <div>
                  <Field label="Wi-Fi network (optional)">
                    <input
                      value={kit.wifiName}
                      maxLength={32}
                      autoComplete="off"
                      onChange={(e) =>
                        setKit((k) => ({ ...k, wifiName: e.target.value }))
                      }
                    />
                  </Field>
                  <Field
                    label="Wi-Fi password (optional)"
                    hint="Included in your privately stored PDF when you request email delivery. Keep door codes in private booking messages."
                  >
                    <input
                      value={kit.wifiPassword}
                      maxLength={63}
                      autoComplete="off"
                      spellCheck={false}
                      onChange={(e) =>
                        setKit((k) => ({ ...k, wifiPassword: e.target.value }))
                      }
                    />
                  </Field>
                </div>
                <div>
                  <fieldset className={styles.checks}>
                    <legend>House rules</legend>
                    {HOUSE_RULES.map((rule) => (
                      <label key={rule}>
                        <input
                          type="checkbox"
                          checked={kit.rules.includes(rule)}
                          onChange={() => toggle("rules", rule)}
                        />
                        {rule}
                      </label>
                    ))}
                  </fieldset>
                </div>
                <div>
                  <fieldset className={styles.checks}>
                    <legend>Checkout steps</legend>
                    {CHECKOUT_STEPS.map((item) => (
                      <label key={item}>
                        <input
                          type="checkbox"
                          checked={kit.checkoutSteps.includes(item)}
                          onChange={() => toggle("checkoutSteps", item)}
                        />
                        {item}
                      </label>
                    ))}
                  </fieldset>
                </div>
                <div>
                  <Field
                    label="Your own house rules"
                    hint="One per line, up to four."
                  >
                    <textarea
                      rows={2}
                      value={kit.customRules}
                      maxLength={280}
                      onChange={(e) =>
                        setKit((k) => ({
                          ...k,
                          customRules: e.target.value
                            .split("\n")
                            .slice(0, 4)
                            .join("\n"),
                        }))
                      }
                    />
                  </Field>
                  <Field
                    label="Your own checkout steps"
                    hint="One per line, up to four."
                  >
                    <textarea
                      rows={2}
                      maxLength={280}
                      value={kit.customCheckout}
                      onChange={(e) =>
                        setKit((k) => ({
                          ...k,
                          customCheckout: e.target.value
                            .split("\n")
                            .slice(0, 4)
                            .join("\n"),
                        }))
                      }
                    />
                  </Field>
                </div>
              </FocusedGuide>
              <p className={styles.privacyNote}>
                <Lock size={13} /> Encrypted in this tab. Included in your downloads or privately imported when you choose Continue with my guide.
              </p>
            </aside>
          </div>
        )}

        {step === 2 && (
          <>
            <section
              className={styles.bookReview}
              aria-label="Review your guest book"
            >
              <div>
                <h3>Make it guest-ready</h3>
                <p>
                  These are reminders, not requirements. Review every page
                  before sharing. Your file contains any Wi-Fi and host contact
                  details you entered.
                </p>
              </div>
              <ul>
                {review.map((item) => (
                  <li key={item.label} data-ready={item.ready}>
                    {item.ready ? (
                      <Check size={16} />
                    ) : (
                      <span aria-hidden>○</span>
                    )}
                    {item.label}
                    <span>{item.ready ? "Added" : "Not added"}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                className={styles.textButton}
                onClick={() => goStep(1)}
              >
                Edit property details <ArrowRight size={16} />
              </button>
            </section>
            <div className={styles.downloadCards}>
              <article>
                <FileText size={28} />
                <h3>Your guest welcome book</h3>
                <p>
                  A coordinated book for your property, with working Wi-Fi codes
                  and clickable Google Maps cards. Choose the pages you want to
                  share.
                </p>
                <fieldset className={styles.pageChoices}>
                  <legend>Include in your PDF</legend>
                  {availablePages.map((p) => (
                    <label key={p.key}>
                      <input
                        type="checkbox"
                        checked={!excludedPages.includes(p.key)}
                        onChange={(e) =>
                          setExcludedPages((old) =>
                            e.target.checked
                              ? old.filter((key) => key !== p.key)
                              : [...old, p.key],
                          )
                        }
                      />
                      {p.label}
                    </label>
                  ))}
                </fieldset>
                <Field label="Paper size">
                  <select
                    value={paperSize}
                    onChange={(e) => setPaperSize(e.target.value as PaperSize)}
                  >
                    <option value="letter">US Letter (8.5 × 11 in)</option>
                    <option value="a4">A4 (210 × 297 mm)</option>
                  </select>
                </Field>
                <button
                  type="button"
                  className={styles.primary}
                  onClick={() => download("kit")}
                  disabled={!!exportKind || !selectedPages.length}
                >
                  {exportKind === "kit" ? (
                    <Loader2 className={styles.spin} size={18} />
                  ) : (
                    <Download size={18} />
                  )}{" "}
                  {exportKind === "kit" ? "Preparing & emailing your PDF…" : `Email my ${selectedPages.length}-page PDF`}
                </button>
                <small>
                  Your finished file is stored privately and emailed as a link valid for 7 days. Print at actual size on your selected paper. Or send the PDF
                  privately through your booking app. Test Wi-Fi and map links
                  before sharing. Host message templates below stay out of the
                  guest book.
                </small>
              </article>
              <article>
                <Monitor size={28} />
                <h3>Save your TV image</h3>
                <p>
                  A 1920 × 1080 still image with your first four local picks.
                  Use your TV’s photo app or a USB drive if supported.
                </p>
                <button
                  type="button"
                  className={styles.secondary}
                  onClick={() => download("png")}
                  disabled={!!exportKind}
                >
                  {exportKind === "png" ? (
                    <Loader2 className={styles.spin} size={18} />
                  ) : (
                    <Download size={18} />
                  )}{" "}
                  {exportKind === "png" ? "Preparing & emailing your image…" : "Email my TV image"}
                </button>
                <small>
                  The downloaded image leaves out the live clock, weather and
                  sample QR. Use the printable Wi-Fi sign for a working Wi-Fi
                  code.
                </small>
              </article>
            </div>
            {deliverySent && (
              <div className={styles.success} role="status">
                <Check size={20} />
                <div>
                  <strong>Your download link is on its way.</strong>
                  <p>Check {deliveryEmail}, including your spam folder. Your private link works for 7 days. Anyone you share it with can open it.</p>
                </div>
              </div>
            )}
            <h3 className={styles.kitSubhead}>Copy your guest messages</h3>
            <ul className={styles.messages}>
              {guestMessages(kitData).map((m) => (
                <li key={m.title}>
                  <div className={styles.messageHead}>
                    <strong>{m.title}</strong>
                    <span>{m.when}</span>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(m.text);
                          setCopied(m.title);
                          track("welcome_generator_message_copied", {
                            message: m.title,
                          });
                        } catch {
                          setError(
                            "Copy isn’t available in this browser. Select the message text and copy it instead.",
                          );
                        }
                      }}
                    >
                      {copied === m.title ? (
                        <Check size={14} />
                      ) : (
                        <Copy size={14} />
                      )}
                      {copied === m.title ? "Copied" : "Copy"}
                    </button>
                  </div>
                  <p>{m.text}</p>
                </li>
              ))}
            </ul>
          </>
        )}

        {step === 3 && (
          <div className={styles.kitGrid}>
            <div className={styles.connectCard}>
              <Monitor size={30} />
              <h3>Take your guide to the TV</h3>
              <ol>
                <li>
                  <strong>Create an account or sign in</strong>
                  <p>
                    Use the same email you verified for your guide{deliveryEmail ? " (" + deliveryEmail + ")" : ""}.
                  </p>
                </li>
                <li>
                  <strong>Confirm your property</strong>
                  <p>
                    Review the rental name and stay hours. If you already have properties, choose the right rental when pairing.
                  </p>
                </li>
                <li>
                  <strong>Connect your TV</strong>
                  <p>
                    Open the PiAds player on your TV. Enter its pairing code and keep your guide selected. <a href="/get-started#guest" target="_blank" rel="noopener noreferrer">See TV setup instructions</a>.
                  </p>
                </li>
              </ol>
              <button
                type="button"
                onClick={() => void connectTv()}
                className={styles.primary}
                disabled={handoffState === "waiting"}
              >
                {handoffState === "waiting" ? (
                  <>
                    <Loader2 className={styles.spin} size={18} /> Opening PiAds…
                  </>
                ) : (
                  <>
                    {!deliveryToken ? "Verify email to continue" : handoffState === "sent" ? "Return to PiAds" : GUEST_HANDOFF ? "Continue to PiAds Guest" : "Continue with my guide"} <ArrowRight size={18} />
                  </>
                )}
              </button>
              {handoffState === "sent" && (
                <p role="status" className={styles.success}>
                  Your guide is ready in the PiAds tab. Continue there to sign
                  up.
                </p>
              )}
              <p className={styles.fineprint}>
                {GUEST_HANDOFF ? "PiAds Guest is in private beta. TV pairing requires an invited account. Your PDF is free without an account." : "No card to start. See screen plans for ongoing TV service."}
              </p>
              <p className={styles.privacyNote}>
                Your saved guide is available for 24 hours. Pairing adds it to a new TV. Existing screens stay as they are.
              </p>
              <a
                className={styles.textButton}
                href={GUEST_HANDOFF ? ACCOUNT_URL : hostSignupUrl(APP_URL, "short_term_rental")}
                target="_blank"
                rel="noopener noreferrer"
              >
                Start without importing my guide
              </a>
            </div>
            <aside className={styles.panel}>
              <h3>Want help getting set up?</h3>
              <p className={styles.stepDescription}>
                Optional. Share a way to reach you and the PiAds team can follow
                up about your TV setup.
              </p>
              {contactState === "saved" ? (
                <p role="status" className={styles.success}>
                  <Check size={18} /> Your request is saved. We’ll follow up
                  using the details you shared.
                </p>
              ) : (
                <form
                  onSubmit={submitContact}
                  noValidate
                  className={styles.contactForm}
                >
                  <Field label="Email (optional)">
                    <input
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      maxLength={254}
                    />
                  </Field>
                  <Field label="Phone (optional)">
                    <input
                      type="tel"
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      maxLength={32}
                    />
                  </Field>
                  <TurnstileWidget onToken={onToken} resetKey={captchaReset} />
                  <button
                    type="submit"
                    className={styles.secondary}
                    disabled={contactState === "sending"}
                  >
                    {contactState === "sending"
                      ? "Saving your request…"
                      : "Request setup help"}
                  </button>
                  {contactError && (
                    <p role="alert" className={styles.error}>
                      {contactError}
                    </p>
                  )}
                  <p className={styles.privacyNote}>
                    By requesting help, you’re asking PiAds to contact you about
                    setup. This is separate from downloading your kit.
                  </p>
                </form>
              )}
            </aside>
          </div>
        )}
        {step === 2 && (
          <footer className={styles.flowFooter}>
            <button
              type="button"
              className={styles.textButton}
              onClick={() => goStep(1)}
            >
              <ArrowLeft size={16} /> Back to guest details
            </button>
            <button
              type="button"
              className={styles.secondary}
              onClick={() => goStep(3)}
            >
              Next: put this on my TV{" "}
              <ArrowRight size={18} />
            </button>
          </footer>
        )}
      </section>
      {workspace && loaded && result && draftStatus !== "saved" && <p className={styles.fineprint} role={draftStatus === "failed" ? "alert" : undefined}>{draftStatus === "failed" ? "This browser couldn’t save your latest edits. Keep this tab open and email your guide before leaving." : "Saving your guide in this tab…"}</p>}
      <GeneratorAccess initialMarketingOptIn={marketingOptIn} verificationLabel={pendingAction === "kit" ? "Verify & email my guide" : pendingAction === "png" ? "Verify & email my TV image" : "Verify & continue"} key={`${pendingAction || "closed"}:${deliveryEmail}`} initialEmail={deliveryEmail} autoRequest={autoRequestEmail && pendingAction === "kit"} requirePhone={pendingAction === "art"} open={pendingAction !== null} onClose={() => { setPendingAction(null); setAutoRequestEmail(false); }} onVerified={(verifiedToken, verifiedEmail, hasPhone) => {
        const action = pendingAction; setDeliveryToken(verifiedToken); setDeliveryEmail(verifiedEmail); setDeliveryHasPhone(hasPhone); setAutoRequestEmail(false); setPendingAction(null);
        if (action === "art") void createArtwork(verifiedToken);
        else if (action === "transfer") setError(""); // Open the new tab only on a user click, including in mobile Safari.
        else if (action) void download(action, verifiedToken);
      }} />
      <Dialog.Root
        open={previewPage !== null}
        onOpenChange={(open) => {
          if (!open) setPreviewPage(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className={styles.previewOverlay} />
          <Dialog.Content className={styles.previewDialog}>
            <div className={styles.previewDialogHeader}>
              <Dialog.Title>
                {previewPage !== null
                  ? KIT_PAGES[previewPage].label
                  : "Page preview"}
              </Dialog.Title>
              <Dialog.Close
                className={styles.textButton}
                aria-label="Close page preview"
              >
                <X size={22} />
              </Dialog.Close>
            </div>
            <Dialog.Description className={styles.privacyNote}>
              Preview of the page included in your PDF. Scroll to see the full
              page.
            </Dialog.Description>
            <div className={styles.fullPage}>
              {previewPage !== null &&
                (() => {
                  const Page = KIT_PAGES[previewPage].Page;
                  return <Page data={kitData} />;
                })()}
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      {exportKind && (
        <div
          aria-hidden
          className={styles.exportStage}
          style={{
            width: exportKind === "kit" ? PAGE_W : 1920,
            height: "auto",
          }}
        >
          <div
            ref={stageRef}
            style={
              exportKind === "png"
                ? { position: "relative", width: 1920, height: 1080 }
                : undefined
            }
          >
            {exportKind === "kit" ? (
              selectedPages.map(({ key, Page }) => (
                <Page key={key} data={kitData} />
              ))
            ) : (
              <WelcomeScreen data={screen} frozen />
            )}
          </div>
        </div>
      )}
    </>
  );
}
