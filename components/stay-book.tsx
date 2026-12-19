"use client";
import { useState, useEffect, useRef, type ReactNode } from "react";
import {
  Wifi,
  BookOpen,
  MapPin,
  Copy,
  Check,
  ArrowRight,
  ChevronRight,
  Clock3,
  FileText,
  ArrowUpRight,
  Star,
  ChevronLeft,
  QrCode,
  Home,
  Coffee,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import {
  safeGuestUrl,
  wifiQrValue,
  type GuestGuideData,
} from "@/app/(marketing)/airbnb-welcome-book-generator/sample-guest-data";
import s from "./stay-book.module.css";

export type BookStep = "wifi" | "guides" | "nearby" | "offer";
const tabs = [
  ["wifi", "Wi-Fi", Wifi],
  ["guides", "Guest book", BookOpen],
  ["nearby", "Nearby", MapPin],
] as const;

type Props = {
  guide: GuestGuideData;
  children?: ReactNode;
  preview?: boolean;
  demo?: boolean;
  tour?: BookStep;
  onInteract?: (step: BookStep) => void;
};
function Photo({ src }: { src?: string | null }) {
  const [bad, failed] = useState("");
  const url = safeGuestUrl(src);
  return url && bad !== url ? (
    <img
      src={url}
      alt=""
      referrerPolicy="no-referrer"
      onError={() => failed(url)}
    />
  ) : null;
}

export default function StayBook({
  guide,
  children,
  preview,
  demo,
  tour,
  onInteract,
}: Props) {
  const [selected, set] = useState<BookStep>("wifi");
  const [copy, message] = useState("");
  const [expired, expire] = useState("");
  const panel = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const active = tour ?? selected;
  const key = active === "offer" ? "nearby" : active;
  const wifi = guide.wifi;
  const open = wifi.security === "nopass";
  const value = open ? wifi.ssid : wifi.password;
  const manual = safeGuestUrl(guide.manual_url);
  const { sponsor } = guide;
  const until = sponsor?.until;
  // Only the marketing demo may display an undated sample.
  const offer =
    sponsor &&
    (until ? expired !== until && Date.parse(until) > Date.now() : demo)
      ? sponsor
      : null;
  useEffect(() => {
    if (!until) return;
    let timer: number;
    const schedule = () => {
      const remaining = Date.parse(until) - Date.now();
      if (remaining > 0)
        timer = window.setTimeout(schedule, Math.min(remaining, 2147483647));
      else expire(until);
    };
    schedule();
    return () => clearTimeout(timer);
  }, [until]);
  useEffect(() => message(""), [value, active]);
  function go(step: BookStep) {
    set(step);
    onInteract?.(step);
    requestAnimationFrame(() => {
      panel.current?.scrollTo({ top: 0, behavior: "instant" });
      heading.current?.focus({ preventScroll: true });
    });
  }
  async function copyValue() {
    try {
      await navigator.clipboard.writeText(value);
      message("Copied");
    } catch {
      message("Press and hold to copy manually");
    }
  }
  const title =
    active === "wifi"
      ? "Wi-Fi"
      : active === "guides"
        ? "Guest book"
        : active === "offer" && offer
          ? offer.business
          : "Nearby";
  return (
    <article
      className={s.book}
      aria-label="Your guest guide"
      data-step={active}
      data-tour={tour}
      data-style={guide.design?.style}
      data-ph-mask
    >
      {preview && (
        <small className={s.preview}>
          Phone preview · Your unsaved changes
        </small>
      )}
      <div className={s.panel} ref={panel}>
        <header className={s.hero}>
          <Photo src={guide.design?.artwork_url} />
          <div>
            <span>
              {guide.guest_name ? "Welcome, " + guide.guest_name : "Welcome"}
            </span>
            <strong>{guide.property_name || "Make yourself at home"}</strong>
          </div>
        </header>
        <div key={active} className={s.page}>
          {active === "offer" && offer && (
            <button className={s.back} onClick={() => go("nearby")}>
              <ChevronLeft />
              All places
            </button>
          )}
          <h2 ref={heading} tabIndex={-1}>
            {title}
          </h2>
          {active === "wifi" && (
            <>
              {wifi.ssid ? (
                <div className={s.card}>
                  <div className={s.network}>
                    <Wifi aria-hidden="true" />
                    <div>
                      <small>{demo ? "Sample network" : "Network"}</small>
                      <strong>{wifi.ssid}</strong>
                    </div>
                  </div>
                  <div className={s.password}>
                    <small>{open ? "Access" : "Password"}</small>
                    <strong>
                      {open
                        ? "No password needed"
                        : value || "Ask your host for the password"}
                    </strong>
                  </div>
                  {!!value && (
                    <button
                      className={s.primary}
                      onClick={copyValue}
                      aria-live="polite"
                    >
                      {copy === "Copied" ? <Check /> : <Copy />}
                      {copy || (open ? "Copy network name" : "Copy password")}
                    </button>
                  )}
                </div>
              ) : (
                <p className={s.card}>
                  Ask your host for the Wi-Fi details. You can still open the
                  guest book below.
                </p>
              )}
              {wifi.ssid && (
                <p className={s.hint}>
                  {tour ? (
                    "Join in Wi-Fi settings, then come back to open your guest book."
                  ) : (
                    <>
                      {demo ? "Preview only. " : ""}Choose {wifi.ssid} in Wi-Fi
                      settings{open || !value ? "" : " and paste the password"}.
                      Return here for your guest book.
                    </>
                  )}
                </p>
              )}
              <button className={s.next} onClick={() => go("guides")}>
                Open guest book <ArrowRight />
              </button>
              {!tour && wifi.ssid && value && !demo && (
                <details className={s.qr}>
                  <summary>
                    <QrCode />
                    Connect another device
                  </summary>
                  <QRCodeSVG
                    value={wifiQrValue(wifi)}
                    size={164}
                    marginSize={4}
                    level="M"
                    title="Wi-Fi for another device"
                  />
                  <p>Scan with the other device to join the network.</p>
                </details>
              )}
            </>
          )}
          {active === "guides" && (
            <>
              {guide.welcome_message && (
                <p className={s.welcome}>{guide.welcome_message}</p>
              )}
              {guide.checkout_text && (
                <div className={s.card}>
                  <h3>
                    <Clock3 />
                    Checkout
                  </h3>
                  <p>{guide.checkout_text}</p>
                </div>
              )}
              {guide.house_notes.length > 0 && (
                <div className={s.card}>
                  <h3>
                    <Home />
                    House notes
                  </h3>
                  <ul>
                    {guide.house_notes.map((note, i) => (
                      <li key={i}>{note}</li>
                    ))}
                  </ul>
                </div>
              )}
              {manual && (
                <a
                  className={s.next}
                  href={manual}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <FileText />
                  {guide.manual_name || "House manual"}
                  <ArrowUpRight />
                </a>
              )}
              {!guide.checkout_text &&
                !guide.house_notes.length &&
                !manual &&
                !guide.welcome_message && (
                  <p>Ask your host if you need help during your stay.</p>
                )}
              <button className={s.next} onClick={() => go("nearby")}>
                Explore nearby <ArrowRight />
              </button>
            </>
          )}
          {key === "nearby" &&
            (active === "offer" && offer ? (
              <div className={s.deal}>
                <Photo src={offer.photo_url} />
                <div className={s.card}>
                  <small>{demo ? "Sample sponsored offer" : "Sponsored"}</small>
                  <strong>{offer.caption}</strong>
                  {offer.code && (
                    <p>
                      Show at the counter <b>{offer.code}</b>
                    </p>
                  )}
                  {demo && <small>Demo only · Not redeemable</small>}
                </div>
              </div>
            ) : (
              <>
                {guide.picks.length > 0 && (
                  <div className={s.list}>
                    {guide.picks.map((place) => {
                      const url = safeGuestUrl(place.map_url);
                      const content = (
                        <>
                          <span className={s.photo}>
                            <MapPin />
                            <Photo src={place.photo_url} />
                          </span>
                          <span>
                            <strong>{place.name}</strong>
                            {place.blurb && <span>{place.blurb}</span>}
                            {typeof place.rating === "number" && (
                              <small>
                                <Star />
                                {place.rating.toFixed(1)} · Google
                              </small>
                            )}
                            {place.credit && (
                              <small>{place.credit} · Google Maps</small>
                            )}
                          </span>
                          {url && <ArrowUpRight />}
                        </>
                      );
                      return url ? (
                        <a
                          key={place.place_id}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={"Get directions to " + place.name}
                        >
                          {content}
                        </a>
                      ) : (
                        <div key={place.place_id}>{content}</div>
                      );
                    })}
                  </div>
                )}
                {offer && (
                  <button className={s.feature} onClick={() => go("offer")}>
                    <span className={s.photo}>
                      <Coffee />
                      <Photo src={offer.photo_url} />
                    </span>
                    <span>
                      <small>{demo ? "Sponsored · Sample" : "Sponsored"}</small>
                      <strong>{offer.business}</strong>
                      <span>{offer.caption}</span>
                    </span>
                    <ChevronRight />
                  </button>
                )}
                {!guide.picks.length && !offer && (
                  <p>Your host hasn’t added any local picks yet.</p>
                )}
              </>
            ))}
        </div>
        {children && (
          <div className={s.extra} hidden={active !== "guides"}>
            {children}
          </div>
        )}
      </div>
      <nav aria-label="Guide sections">
        {tabs.map(([id, name, Icon]) => (
          <button key={id} aria-pressed={key === id} onClick={() => go(id)}>
            <Icon aria-hidden="true" />
            {name}
          </button>
        ))}
      </nav>
    </article>
  );
}
