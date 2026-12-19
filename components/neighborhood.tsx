import { SAMPLE_SPONSOR } from "@/app/(marketing)/airbnb-welcome-book-generator/demo";
import { useState } from "react";
import {
  X,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Star,
} from "lucide-react";
import {
  safeGuestUrl,
  type GuestGuideData,
} from "@/app/(marketing)/airbnb-welcome-book-generator/sample-guest-data";
import s from "./neighborhood.module.css";

export function Discovery() {
  return (
    <div className={s.discovery} role="status">
      <svg aria-hidden="true" viewBox="0 0 640 360" fill="none">
        <g className={s.streets}>
          <path
            fill="#285c49"
            d="M24 108 188 55l36 95-155 65zM392 154l128-40 36 79-129 49z"
          />
          <path
            stroke="#316558"
            strokeWidth="24"
            d="M-40 290Q46 171 187 228T393 95T698 4"
          />
          <g stroke="#50806a" strokeWidth="2">
            <path d="m-10 6 161 399M64-10l149 380M149-20l155 394M243-50l178 430M383-40l157 428M467-32l166 404M542-40l152 372M-32 90 285-38M-34 152 480-49M-16 322 690 44M146 332 710 114M234 373 699 187M432 395 722 284" />
            <path
              strokeWidth="6"
              d="M-30 245 670-27M-60 302C126 272 261 86 692 107M345-40q-44 158 106 414"
            />
          </g>
        </g>
        <g
          className={s.route}
          stroke="#e2f3a6"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path
            pathLength="1"
            d="M95 184 183 150 205 207 320 163 414 127 434 176 542 134"
          />
        </g>
        {[
          [95, 184],
          [205, 207],
          [414, 127],
          [542, 134],
        ].map(([x, y], i) => (
          <circle
            key={x}
            cx={x}
            cy={y}
            r="7"
            fill="#fff8df"
            stroke="#173d32"
            strokeWidth="3"
            className={s.point}
            style={{ animationDelay: i * 0.45 + "s" }}
          />
        ))}
        <circle
          className={s.ripple}
          cx="320"
          cy="163"
          r="48"
          fill="#dff895"
          fillOpacity=".16"
          stroke="#dff895"
        />
        <g className={s.pin}>
          <path
            fill="#e0f48e"
            d="M320 163c-5-9-33-34-33-57a33 33 0 0 1 66 0c0 23-28 48-33 57"
          />
          <path
            fill="#133a30"
            d="m303 104 17-15 17 15h-4v16h-10v-11h-6v11h-10v-16z"
          />
        </g>
      </svg>
      <span>Finding your rental and local picks…</span>
    </div>
  );
}

export function Neighborhood({
  picks,
  initial = 0,
  close,
}: {
  picks: GuestGuideData["picks"];
  initial?: number;
  close?: () => void;
}) {
  const [index, select] = useState(initial);
  const [broken, setBroken] = useState<string[]>([]);
  const item = picks[index];
  if (!item) return null;
  const move = (step: number) =>
    select((i) => (i + step + picks.length) % picks.length);
  const map = safeGuestUrl(item.map_url);
  return (
    <div
      className={s.gallery}
      role="region"
      aria-label="Neighborhood places"
      data-ph-mask
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          move(e.key === "ArrowLeft" ? -1 : 1);
        }
      }}
    >
      {close && (
        <button
          aria-label="Close nearby places"
          className={s.close}
          onClick={close}
        >
          <X />
        </button>
      )}
      <div className={s.picture} key={item.place_id}>
        {item.photo_url && !broken.includes(item.place_id) ? (
          <img
            src={item.photo_url}
            referrerPolicy="no-referrer"
            alt=""
            onError={() => setBroken((prev) => [...prev, item.place_id])}
          />
        ) : (
          <MapPin size={52} />
        )}
        {item.credit && !broken.includes(item.place_id) && (
          <small>{item.credit} · Google Maps</small>
        )}
      </div>
      <div className={s.info} aria-live="polite" aria-atomic="true">
        <strong>{item.name}</strong>
        <div>
          {!!item.rating && (
            <span>
              <Star size={15} fill="currentColor" /> {item.rating}
            </span>
          )}
          {item.place_id === "demo-bakery" ? (
            <Offer />
          ) : (
            item.blurb && <span>{item.blurb}</span>
          )}
        </div>
      </div>
      <div className={s.nav}>
        {picks.length > 1 && (
          <>
            <button aria-label="Previous place" onClick={() => move(-1)}>
              <ChevronLeft />
            </button>
            <span>
              {index + 1} / {picks.length}
            </span>
            <button aria-label="Next place" onClick={() => move(1)}>
              <ChevronRight />
            </button>
          </>
        )}
        {map && (
          <a href={map} target="_blank" rel="noreferrer">
            Google Maps <ArrowUpRight size={16} />
          </a>
        )}
      </div>
    </div>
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
