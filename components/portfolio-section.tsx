"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Tv,
} from "lucide-react";
import { SAMPLE_SPONSOR as bakery } from "@/app/(marketing)/airbnb-welcome-book-generator/demo";
import { trackCta } from "@/lib/analytics";
import { deviceGuides, guidePath } from "@/lib/device-guides";
import { DeviceArt } from "./device-art";
import { useScrollScenes } from "./use-scroll-scenes";
import s from "./portfolio-section.module.css";

const chapters = [
  {
    label: "Approve",
    title: "You choose",
    emphasis: "the sponsor.",
    copy: "Opt in to local sponsorships at your rental. The bakery offers $100 to feature its breakfast deal. You decide whether to accept.",
  },
  {
    label: "Play",
    title: "Your guests",
    emphasis: "see the offer.",
    copy: "The bakery appears in the local picks on your welcome screen. PiAds verifies that the offer played on TV. Guests can take the code with them.",
  },
  {
    label: "Earn",
    title: "Your share",
    emphasis: "of the booking.",
    copy: "With a 70% host share, you earn $70 from this $100 booking after verified playback. The bakery covers the free coffee.",
  },
];

const instructions = {
  "fire-tv":
    "Find PiAds in the Amazon Appstore on your Fire TV. Open the app to get your pairing code.",
  "apple-tv":
    "Open the App Store on your Apple TV, install PiAds, then pair it with your rental.",
  "android-tv":
    "Install PiAds from Google Play on your Android TV. Use the code on the TV to connect it.",
  chromecast:
    "Search for PiAds under Apps on Google TV. Open the player to pair your screen.",
  "raspberry-pi":
    "Confirm your board and player image with PiAds, then connect the Pi to your TV over HDMI.",
  browser:
    "Open p.piads.co in your TV’s browser. Pair the TV with the code on screen, then leave the player open.",
};

function Booking({ step }: { step: number }) {
  return (
    <figure className={s.example}>
      <div className={s.scene} key={step}>
        {step === 0 ? (
          <div className={s.booking}>
            <img src={bakery.photo_url} alt="" loading="lazy" />
            <div>
              <strong>{bakery.business}</strong>
              <span>{bakery.caption}</span>
            </div>
            <div>
              <b>
                <Check size={16} /> Approved
              </b>
              <strong>$100</strong>
            </div>
          </div>
        ) : step === 1 ? (
          <div className={s.screen}>
            <span>Welcome, Johnny</span>
            <div>
              <img src={bakery.photo_url} alt="" />
              <span>
                <small>Sponsored</small>
                {bakery.business}
              </span>
              <b>{bakery.code}</b>
            </div>
            <b>
              <Tv size={17} /> Verified on TV
            </b>
          </div>
        ) : (
          <div className={s.dial}>
            <svg viewBox="0 0 100 100" aria-hidden="true">
              <circle
                cx="50"
                cy="50"
                r="46"
                pathLength="100"
                stroke="#66867a"
              />
              <circle
                cx="50"
                cy="50"
                r="46"
                pathLength="100"
                stroke="var(--lime)"
                strokeDasharray="70 100"
              />
            </svg>
            <span>Your share</span>
            <strong>$70</strong>
            <span>PiAds receives $30</span>
          </div>
        )}
      </div>
      <figcaption>Example booking · Actual earnings vary</figcaption>
    </figure>
  );
}

export function PortfolioSection({ connect }: { connect?: () => void }) {
  const earn = useScrollScenes(chapters.length);
  const device = useScrollScenes(deviceGuides.length);
  const chapter = chapters[earn.index];
  const current = deviceGuides[device.index];
  const cycle = (by: number) =>
    device.select((i) => (i + by + deviceGuides.length) % deviceGuides.length);
  return (
    <>
      <section
        id="pricing"
        className={s.earn}
        ref={earn.track}
        aria-labelledby="revenue-title"
      >
        <div id="property-managers" className={s.frame}>
          <div className={s.copy}>
            <span id="for-hosts" className={s.label}>
              Local sponsorships
            </span>
            <div className={s.steps} role="group" aria-label="How hosts earn">
              {chapters.map(({ label }, i) => (
                <button
                  key={label}
                  aria-pressed={i === earn.index}
                  onClick={() => earn.select(i)}
                >
                  {label}
                </button>
              ))}
            </div>
            <div key={chapter.label} className={s.words}>
              <h2 id="revenue-title">
                {chapter.title}
                <br />
                <em>{chapter.emphasis}</em>
              </h2>
              <p>{chapter.copy}</p>
            </div>
            <div className={s.follow}>
              <a
                className={s.ask}
                href="/contact"
                onClick={() =>
                  trackCta("Ask about local sponsorships", "homepage")
                }
              >
                Ask about local sponsorships <ArrowUpRight size={17} />
              </a>
              <a href="#how-it-works" className={s.ask}>
                Choose a device ↓
              </a>
            </div>
          </div>
          <Booking step={earn.index} />
        </div>
      </section>
      <section
        id="how-it-works"
        className={s.setup}
        ref={device.track}
        aria-labelledby="setup-title"
      >
        <div className={s.station}>
          <div className={s.stage}>
            <div className={s.copy}>
              <h2 id="setup-title">
                Choose your <em>device.</em>
              </h2>
              <div className={s.pager}>
                <button aria-label="Previous device" onClick={() => cycle(-1)}>
                  <ChevronLeft />
                </button>
                <strong>{current.name}</strong>
                <button aria-label="Next device" onClick={() => cycle(1)}>
                  <ChevronRight />
                </button>
              </div>
              <p className={s.instructions} key={current.id}>
                {instructions[current.id]}
              </p>
              <div className={s.links}>
                <Link href={guidePath(current.id)} prefetch={false}>
                  Set up {current.name} <ArrowUpRight size={17} />
                </Link>
                {connect ? (
                  <button onClick={connect}>Put it on my TV</button>
                ) : (
                  <a href="/get-started#guest">Start TV setup</a>
                )}
              </div>
            </div>
            <div className={s.product}>
              {deviceGuides.map(({ id }) => (
                <div key={id} data-featured={id === current.id}>
                  <DeviceArt device={id} />
                </div>
              ))}
            </div>
          </div>
          <nav className={s.players} aria-label="Device setup guides">
            {deviceGuides.map(({ id, name }) => (
              <Link
                key={id}
                href={guidePath(id)}
                prefetch={false}
                aria-label={name + " setup guide"}
                data-featured={current.id === id}
              >
                <DeviceArt device={id} />
                <span>
                  {name} <ArrowUpRight size={13} aria-hidden="true" />
                </span>
              </Link>
            ))}
          </nav>
          <p className={s.note}>
            Live TV requires a <a href="/pricing">screen plan</a>. Streaming
            shortcuts like Netflix and YouTube depend on the device and use your
            guests’ accounts.
          </p>
        </div>
      </section>
    </>
  );
}
