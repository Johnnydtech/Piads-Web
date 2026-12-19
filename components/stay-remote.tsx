"use client";
import { useState, useEffect } from "react";
import {
  Home,
  Wifi,
  BookOpen,
  MapPin,
  Check,
  Copy,
  ChevronRight,
  ArrowLeft,
  ArrowUpRight,
  Tv,
  Coffee,
} from "lucide-react";
import { sampleGuest } from "@/app/(marketing)/airbnb-welcome-book-generator/sample-experience";
import { SAMPLE_SPONSOR } from "@/app/(marketing)/airbnb-welcome-book-generator/demo";
import {
  safeGuestUrl,
  type GuestGuideData,
} from "@/app/(marketing)/airbnb-welcome-book-generator/sample-guest-data";
import type { SampleStyle } from "@/app/(marketing)/airbnb-welcome-book-generator/samples/sample-data";
import type { RoomPreview } from "@/lib/room-preview";
import { GuestPad, StreamPreview } from "./guest-pad";
import { isService, allowedView, type RemoteView } from "@/lib/remote-view";
import s from "./stay-remote.module.css";

const tabs = [
  ["home", "Home", Home],
  ["remote", "Remote", Tv],
  ["guides", "Guides", BookOpen],
  ["wifi", "Wi-Fi", Wifi],
  ["nearby", "Nearby", MapPin],
] as const;
export type Controls = {
  guide: GuestGuideData;
  view: RemoteView;
  choose: (view: RemoteView) => void;
  url: string | null;
  manual?: boolean;
};

export function useStayRemote(
  preview: RoomPreview | null,
  theme: SampleStyle,
): Controls {
  const [sampleKey, setSampleKey] = useState("");
  const [view, setView] = useState<RemoteView>("home");
  const [manual, takeOver] = useState(false);
  function choose(next: RemoteView) {
    takeOver(true);
    setView(next);
  }
  const guide = preview?.phone ?? sampleGuest(theme);
  const key = preview ? preview.key : sampleKey;
  useEffect(() => {
    if (preview) return;
    const abort = new AbortController();
    fetch("/api/room-preview?sample", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sample: true }),
      signal: abort.signal,
    })
      .then((r) => r.json())
      .then((data) => {
        if (!abort.signal.aborted && data.key) setSampleKey(data.key);
      })
      .catch(() => {});
    return () => abort.abort();
  }, [preview]);
  useEffect(() => {
    setView("home");
    takeOver(false);
  }, [preview]);
  useEffect(() => {
    if (!key) return;
    let last = "",
      activeUntil = 0,
      timer: number;
    const expires = Date.now() + 30 * 60 * 1000;
    const abort = new AbortController();
    async function watch() {
      if (!key || abort.signal.aborted || Date.now() > expires) return;
      try {
        if (
          !document.hidden &&
          (document.getElementById("guest-remote")?.getBoundingClientRect()
            .bottom ?? 0) > 0
        ) {
          const r = await fetch("/api/room-preview?state", {
            cache: "no-store",
            headers: { "x-preview-key": key },
            signal: abort.signal,
          });
          if (r.status === 404) return;
          const { change } = await r.json();
          if (
            !abort.signal.aborted &&
            change?.id &&
            change.id !== last &&
            allowedView(change.view, guide.picks.length)
          ) {
            last = change.id;
            activeUntil = Date.now() + 90000;
            choose(change.view);
          }
        }
      } catch {
        /* Resume on the next poll after a temporary connection loss. */
      }
      if (!abort.signal.aborted)
        timer = window.setTimeout(watch, Date.now() < activeUntil ? 850 : 5500);
    }
    timer = window.setTimeout(watch, 3500);
    return () => {
      abort.abort();
      clearTimeout(timer);
    };
  }, [key, guide.picks.length]);
  return {
    guide,
    view,
    manual,
    choose,
    url: key ? location.origin + "/stay-preview#" + key : null,
  };
}

function CopyValue({ text }: { text: string }) {
  const [message, set] = useState("Copy password");
  return (
    <button
      className={s.copy}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          set("Copied");
        } catch {
          set("Select the password above");
        }
      }}
    >
      {message === "Copied" ? <Check /> : <Copy />}
      {message}
    </button>
  );
}

export function Offer() {
  return (
    <div className={s.offer}>
      <small>Sample sponsored offer</small>
      <strong>{SAMPLE_SPONSOR.caption}</strong>
      <span>
        Show code <b>{SAMPLE_SPONSOR.code}</b> before paying.
      </span>
      <small>Demo only · Not redeemable</small>
    </div>
  );
}

function Page({ controls, tv = false }: { controls: Controls; tv?: boolean }) {
  const { guide, view, choose } = controls;
  const wifi = guide.wifi.ssid
    ? guide.wifi
    : { ssid: "Guest-WiFi", password: "sample-only" };
  const pick = view.startsWith("place-")
    ? guide.picks[Number(view.slice(6))]
    : null;
  const url = safeGuestUrl(pick?.map_url);
  const offer = SAMPLE_SPONSOR;
  if (view === "remote") return <GuestPad choose={choose} />;
  if (isService(view))
    return <StreamPreview service={view} tv={tv} choose={choose} />;
  if (view === "guides")
    return (
      <>
        <h3>House guide</h3>
        <h4>Checkout</h4>
        <p>{guide.checkout_text}</p>
        {guide.house_notes.length > 0 ? (
          <>
            <h4>House notes</h4>
            {guide.house_notes.map((note, i) => (
              <p key={i}>{note}</p>
            ))}
          </>
        ) : (
          <p>Add your house notes when you set up your guide.</p>
        )}
      </>
    );
  if (view === "wifi")
    return (
      <>
        <h3>Guest Wi-Fi</h3>
        <small>Sample network · Preview only</small>
        <h4>Network</h4>
        <p>{wifi.ssid}</p>
        <h4>Password</h4>
        <p className={s.password}>{wifi.password}</p>
        {!tv && (
          <>
            <CopyValue text={wifi.password} />
            <p>Paste the password in Wi-Fi settings to join.</p>
          </>
        )}
      </>
    );
  if (view === "offer" || pick)
    return (
      <>
        {!tv && (
          <button className={s.back} onClick={() => choose("nearby")}>
            <ArrowLeft />
            All places
          </button>
        )}
        <img
          className={s.photo}
          src={pick ? pick.photo_url || undefined : offer.photo_url}
          alt=""
          referrerPolicy="no-referrer"
        />
        {pick?.credit && <small>{pick.credit} · Google Maps</small>}
        <h3>{pick ? pick.name : offer.business}</h3>
        {pick ? (
          <>
            {!!pick.rating && <p>★ {pick.rating}</p>}
            <p>{pick.blurb}</p>
            {!tv && url && (
              <a href={url} target="_blank" rel="noreferrer">
                Google Maps <ArrowUpRight />
              </a>
            )}
          </>
        ) : (
          <Offer />
        )}
      </>
    );
  if (view === "nearby")
    return (
      <>
        <h3>Nearby</h3>
        <button className={s.row} onClick={() => choose("offer")}>
          <img alt="" src={offer.photo_url} />
          <span>
            {offer.business}
            <small>Sample offer · {offer.caption}</small>
          </span>
          <ChevronRight />
        </button>
        {guide.picks.map((place, i) => (
          <button
            className={s.row}
            key={place.place_id}
            onClick={() => choose(`place-${i}`)}
          >
            {place.photo_url ? (
              <img alt="" src={place.photo_url} referrerPolicy="no-referrer" />
            ) : (
              <MapPin />
            )}
            <span>
              {place.name}
              {place.credit && <small>{place.credit} · Google Maps</small>}
            </span>
            <ChevronRight />
          </button>
        ))}
      </>
    );
  return (
    <>
      <div
        className={s.cover}
        style={{
          backgroundImage: guide.design?.artwork_url
            ? `linear-gradient(transparent,#100f0cd9),url(${JSON.stringify(guide.design.artwork_url)})`
            : undefined,
        }}
      >
        <small>
          {guide.guest_name ? "Welcome, " + guide.guest_name : "Welcome"}
        </small>
        <h3>{guide.property_name}</h3>
      </div>
      <button className={s.row} onClick={() => choose("wifi")}>
        <Wifi />
        <span>
          Guest Wi-Fi<small>{wifi.ssid} · Sample</small>
        </span>
        <ChevronRight />
      </button>
      <button className={s.row} onClick={() => choose("guides")}>
        <BookOpen />
        <span>
          House guide<small>Checkout and house notes</small>
        </span>
        <ChevronRight />
      </button>
      <button className={s.row} onClick={() => choose("offer")}>
        <Coffee />
        <span>
          {offer.caption}
          <small>Sample sponsored offer</small>
        </span>
        <ChevronRight />
      </button>
    </>
  );
}

export function StayRemote({
  controls,
  status = "TV preview",
  touring = false,
}: {
  controls: Controls;
  status?: string;
  touring?: boolean;
}) {
  const { view, choose } = controls;
  return (
    <div
      className={s.remote}
      role="region"
      aria-label="Phone"
      data-ph-mask
      data-tour={touring ? view : undefined}
    >
      <header>
        <Tv size={16} />
        {status}
      </header>
      <div className={s.body} key={view}>
        <Page controls={controls} />
      </div>
      <nav aria-label="TV remote">
        {tabs.map(([key, label, Icon]) => (
          <button
            key={key}
            aria-pressed={
              view === key ||
              (key === "remote" && isService(view)) ||
              (key === "nearby" &&
                (view === "offer" || view.startsWith("place-")))
            }
            onClick={() => choose(key)}
          >
            <Icon />
            {label}
          </button>
        ))}
      </nav>
    </div>
  );
}

export function TVView({ controls }: { controls: Controls }) {
  if (controls.view === "home" || controls.view === "remote") return null;
  return (
    <div
      className={s.tvView}
      data-ph-mask
      data-stream={isService(controls.view)}
    >
      <div
        key={controls.view}
        ref={(node) => {
          if (node) node.inert = true;
        }}
      >
        <Page controls={controls} tv />
      </div>
    </div>
  );
}
