"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowUpRight,
  ScanLine,
  Coffee,
  KeyRound,
  MapPin,
  Wifi,
} from "lucide-react";
import GuestGuide from "@/app/(marketing)/airbnb-welcome-book-generator/sample-guest-guide";
import { sampleGuest } from "@/app/(marketing)/airbnb-welcome-book-generator/sample-experience";
import { SAMPLE_SPONSOR } from "@/app/(marketing)/airbnb-welcome-book-generator/demo";
import {
  sampleBook,
  type SampleStyle,
} from "@/app/(marketing)/airbnb-welcome-book-generator/samples/sample-data";
import s from "./scan-story.module.css";

const scenes = [
  {
    icon: Coffee,
    label: "Sample Airbnb listing",
    title: "A reason to book",
    accent: "your place.",
    text: `“Stay with us and get a free coffee with breakfast at ${SAMPLE_SPONSOR.business}. Scan the TV guide for your code when you arrive.”`,
  },
  {
    icon: ScanLine,
    label: "One scan",
    title: "Take the guide",
    accent: "along.",
    text: "Maya remembers the bakery from your listing. She scans the QR code on the TV and takes the offer with her.",
  },
  {
    icon: Wifi,
    label: "Getting settled",
    title: "First things first.",
    accent: "What’s the Wi-Fi?",
    text: "Guests can copy the password or show a friend the network QR code right from the guide.",
  },
  {
    icon: KeyRound,
    label: "Around the house",
    title: "What time is",
    accent: "checkout?",
    text: "House notes, quiet hours and the morning departure time are right where guests need them.",
  },
  {
    icon: MapPin,
    label: "Out for breakfast",
    title: "Now, about",
    accent: "that coffee.",
    text: `Maya shows ${SAMPLE_SPONSOR.code} at the counter before she pays. She gets a free coffee with breakfast, and the bakery gets a new customer.`,
  },
];
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const step = (v: number) => {
  const t = clamp(v);
  return t * t * (3 - 2 * t);
};

// A short phone has room for the offer but not the Nearby heading above it.
function offerShift(screen: HTMLElement) {
  const section = screen.querySelector('section[id$="-explore"]');
  const offer = section?.querySelector("article");
  if (!section || !offer) return 0;
  const extra = offer.getBoundingClientRect().bottom - section.getBoundingClientRect().top + 92 - screen.clientHeight;
  return extra > 0 ? offer.getBoundingClientRect().top - section.getBoundingClientRect().top - 12 : 0;
}

export function ScanStory({ theme }: { theme: SampleStyle }) {
  const root = useRef<HTMLElement>(null);
  const phone = useRef<HTMLDivElement>(null);
  // When someone explores the guide themselves, release the pinned stage
  // at that point. They can continue down the page without replaying it.
  const manual = useRef(false);
  function explorePhone() {
    if (manual.current) return;
    manual.current = true;
    const section = root.current!;
    const stage = section.firstElementChild!;
    const bounds = section.getBoundingClientRect();
    if (
      bounds.top < 0 &&
      bounds.bottom > stage.clientHeight &&
      getComputedStyle(stage).position === "sticky"
    ) {
      section.style.setProperty(
        "--release",
        stage.clientHeight - bounds.top + "px",
      );
    }
  }
  const [chapter, setChapter] = useState(0);
  const [origin, setOrigin] = useState("https://www.piads.co");
  const book = sampleBook(theme);
  const path = "/airbnb-welcome-book-generator/guest-demo?style=" + theme;
  const scene = scenes[chapter];
  const showOffer = chapter === 0 || chapter === 4;

  useEffect(() => {
    setOrigin(window.location.origin);
    const section = root.current!;
    const stage = section.firstElementChild!;
    const screen = phone.current!;
    const guide = screen.firstElementChild!;
    let frame = 0;
    let previous = -1;
    let active = false;
    manual.current = false;
    section.style.removeProperty("--release");
    const offset = (id: string) => {
      const el = guide.querySelector<HTMLElement>(
        'section[id$="-' + id + '"]',
      )!;
      return (
        el.getBoundingClientRect().top -
        screen.getBoundingClientRect().top +
        screen.scrollTop -
        76
      );
    };
    function paint() {
      frame = 0;
      const bounds = section.getBoundingClientRect();
      const pinned = getComputedStyle(stage).position === "sticky";
      const distance =
        stage.clientHeight *
        (Number(getComputedStyle(section).getPropertyValue("--length")) - 1);
      const p = pinned ? clamp(-bounds.top / distance) : 1;
      if (p === previous) return;
      previous = p;
      const showPhone = !pinned || p >= 0.435;
      if (!showPhone || !pinned) section.style.removeProperty("--release");
      if (!showPhone) manual.current = false;
      if (active !== showPhone) {
        screen.inert = !showPhone;
        active = showPhone;
      }
      section.style.setProperty("--focus", String(step(p / 0.19)));
      section.style.setProperty("--turn", String(step((p - 0.215) / 0.16)));
      section.style.setProperty("--scan", String(step((p - 0.31) / 0.1)));
      section.style.setProperty("--open", String(step((p - 0.39) / 0.085)));
      section.style.setProperty("--progress", String(p));
      if (manual.current) return;
      setChapter(
        !pinned
          ? 0
          : p < 0.25
            ? 0
            : p < 0.435
              ? 1
              : p < 0.65
                ? 2
                : p < 0.83
                  ? 3
                  : 4,
      );
      if (!pinned) return;
      const wifi = Math.max(
        0,
        Math.min(offset("wifi"), offset("house") + 65 - screen.clientHeight),
      );
      const house = offset("house");
      const explore = offset("explore") + offerShift(screen);
      screen.scrollTop =
        wifi * step((p - 0.49) / 0.105) +
        (house - wifi) * step((p - 0.595) / 0.11) +
        (explore - house) * step((p - 0.765) / 0.135);
    }
    function update() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    const resize = new ResizeObserver(() => {
      previous = -1;
      update();
    });
    resize.observe(section);
    resize.observe(stage);
    resize.observe(guide);
    screen.inert = true;
    window.addEventListener("scroll", update, { passive: true });
    paint();
    return () => {
      resize.disconnect();
      window.removeEventListener("scroll", update);
      cancelAnimationFrame(frame);
    };
  }, [theme]);

  function navigate(event: MouseEvent<HTMLDivElement>) {
    const link = (event.target as HTMLElement).closest('nav a[href^="#"]');
    const screen = phone.current!;
    const id = link?.getAttribute("href")?.slice(1);
    const target = id && document.getElementById(id);
    if (!target || !screen.contains(target)) return;
    event.preventDefault();
    explorePhone();
    screen.scrollBy({
      top:
        target.getBoundingClientRect().top -
        screen.getBoundingClientRect().top -
        76 + (id.endsWith("-explore") ? offerShift(screen) : 0),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }

  return (
    <section
      className={s.story}
      ref={root}
      aria-label="A stay at The Willow House"
    >
      <div className={s.stage}>
        <div className={s.copy}>
          <div key={chapter} className={s.words}>
            <span className={chapter === 0 ? s.listing : undefined}>
              <scene.icon size={18} /> {scene.label}
            </span>
            <h2>
              {scene.title} <em>{scene.accent}</em>
            </h2>
            {chapter === 0 ? <blockquote><p>{scene.text}</p></blockquote> : <p>{scene.text}</p>}
          </div>
          <a href={showOffer ? path + "#guest-offer" : path}>
            {showOffer ? "See the sample offer" : "Open the sample guide"} <ArrowUpRight size={17} />
          </a>
        </div>
        <div className={s.devices}>
          <div className={s.tv} aria-hidden="true">
            <img src={book.photo || undefined} alt="" />
            <strong>{book.propertyName}</strong>
            <span>Scan for the guest guide</span>
            <div className={s.code}>
              <QRCodeSVG value={origin + path} size={210} marginSize={4} />
            </div>
            <div className={s.strip}>
              {book.picks.map((pick) => (
                <div
                  key={pick.place_id}
                  data-bakery={pick.place_id === "demo-bakery" || undefined}
                >
                  <img src={pick.photo_url || undefined} alt="" />
                  {pick.name}
                </div>
              ))}
            </div>
          </div>
          <div className={s.bakery} aria-hidden="true">
            <img src={SAMPLE_SPONSOR.photo_url} alt="" />
            <span>Sponsored</span>
            <small>{SAMPLE_SPONSOR.business}</small>
            <strong>{SAMPLE_SPONSOR.caption}</strong>
            <b><ScanLine aria-hidden="true" /> Scan the guide for your code</b>
          </div>
          <div className={s.phone}>
            <div
              className={s.display}
              ref={phone}
              tabIndex={0}
              role="region"
              aria-label="Scrollable sample guest guide"
              onFocus={explorePhone}
              onClick={navigate}
              onWheel={explorePhone}
              onTouchMove={explorePhone}
              onKeyDown={explorePhone}
              onScroll={(e) => {
                if (!manual.current) return;
                const area = e.currentTarget;
                const top =
                  area.getBoundingClientRect().top + area.clientHeight * 0.4;
                const sections = area.querySelectorAll("section[id]");
                setChapter(
                  sections[2].getBoundingClientRect().top < top
                    ? 4
                    : sections[1].getBoundingClientRect().top < top
                      ? 3
                      : 2,
                );
              }}
            >
              <GuestGuide guide={sampleGuest(theme)} embedded />
            </div>
            <div className={s.lens} aria-hidden="true">
              <img src={book.photo || undefined} alt="" />
              <div>
                <QRCodeSVG value={origin + path} size={232} marginSize={4} />
              </div>
            </div>
          </div>
          <small className={s.hint}>
            Scroll inside the phone or tap a section
          </small>
        </div>
        <div className={s.progress} aria-hidden="true" />
      </div>
    </section>
  );
}
