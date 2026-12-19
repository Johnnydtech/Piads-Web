"use client";

import { DeviceArt } from "./device-art";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Pause, Play } from "lucide-react";
import { trackCta } from "@/lib/analytics";
import { deviceGuides, guidePath } from "@/lib/device-guides";
import { GUEST_URL } from "@/lib/app-downloads";
import styles from "./portfolio-section.module.css";

const arrivals = [
  {
    home: "The Willow House",
    guest: "Maya",
    photo: "/guest-demo/art/illustrated-stay.jpg",
  },
  {
    home: "The Coastal Retreat",
    guest: "Alex",
    photo: "/stays/coastal-retreat.webp",
  },
  {
    home: "The Garden Loft",
    guest: "Sam",
    photo: "/guest-demo/art/weekend-postcard.jpg",
  },
];

export function PortfolioSection() {
  const [selected, select] = useState(0);
  const arrival = arrivals[selected];
  const tv = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(true);
  const playing = visible && !paused && !reduced;

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReduced(motion.matches);
    let inView = false;
    const syncVisibility = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= 0.5;
      syncVisibility();
    }, { threshold: 0.5 });
    syncMotion();
    motion.addEventListener("change", syncMotion);
    document.addEventListener("visibilitychange", syncVisibility);
    observer.observe(tv.current!);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", syncMotion);
      document.removeEventListener("visibilitychange", syncVisibility);
    };
  }, []);
  return (
    <>
      <section
        id="pricing"
        className={styles.earn}
        aria-labelledby="revenue-title"
      >
        <div data-reveal className={styles.copy}>
          <span>Back at The Willow House</span>
          <h2 id="revenue-title">
            A local favorite.
            <br />
            <em>A share for you.</em>
          </h2>
          <p>
            Maya gets her coffee. What do you earn? If the bakery pays $100
            for the placement, a 70% share earns your property $70 after
            verified TV delivery.
          </p>
          <p>
            Local sponsorships are optional. You approve each sponsor for each
            rental. The offer stays in local picks and never takes over the TV.
          </p>
          <a
            href="/contact"
            onClick={() => trackCta("Ask about local sponsorships", "homepage")}
          >
            Ask about local sponsorships <ArrowUpRight size={18} />
          </a>
        </div>
        <figure className={styles.share}>
          <div className={styles.dial}>
            <svg className={styles.ring} viewBox="0 0 100 100" aria-hidden="true">
              <circle cx="50" cy="50" r="47" pathLength="100" stroke="#718c7e" strokeDasharray="29.5 70.5" strokeDashoffset="-70" />
              <circle cx="50" cy="50" r="47" pathLength="100" stroke="var(--lime)" strokeDasharray="69.5 100" />
            </svg>
            <span>Your property</span>
            <strong>$70</strong>
            <span>PiAds receives $30</span>
          </div>
          <figcaption>
            Example only. Pilot bookings and earnings vary.
          </figcaption>
        </figure>
      </section>
      <section
        id="property-managers"
        className={styles.homes}
        aria-labelledby="portfolio-title"
      >
        <div data-reveal className={styles.copy} id="for-hosts">
          <span>Between stays</span>
          <h2 id="portfolio-title">
            Who’s arriving <em>next?</em>
          </h2>
          <p>
            Check arrivals and update the welcome on each TV from one dashboard.
            Choose a rental to preview its greeting.
          </p>
          <div
            role="group"
            aria-label="Sample rentals"
            className={styles.choices}
          >
            {arrivals.map(({ home, photo }, i) => (
              <button
                key={home}
                type="button"
                aria-pressed={selected === i}
                onFocus={() => setPaused(true)}
                onClick={() => { setPaused(true); select(i); }}
              >
                <img src={photo} alt="" loading="lazy" />
                {home}
                {selected === i && <Check size={18} />}
                {selected === i && playing && (
                  <span
                    className={styles.progress}
                    aria-hidden="true"
                    onAnimationEnd={() => select(current => (current + 1) % arrivals.length)}
                  />
                )}
              </button>
            ))}
          </div>
          <a
            href={GUEST_URL}
            onClick={() => trackCta("Open PiAds Guest", "homepage")}
          >
            Set up your rental <ArrowUpRight size={18} />
          </a>
        </div>
        <div className={styles.welcome} ref={tv} data-playing={playing}>
          {arrivals.map(({ home, photo }, i) => (
            <img key={home} src={photo} alt="" loading="lazy" data-active={i === selected} />
          ))}
          <div aria-live={playing ? "off" : "polite"} aria-atomic="true">
            <span key={arrival.home}>{arrival.home}</span>
            <strong key={arrival.guest}>Welcome, {arrival.guest}.</strong>
            <small>Make yourself at home.</small>
          </div>
          {!reduced && (
            <button
              type="button"
              aria-label={paused ? "Play rental previews" : "Pause rental previews"}
              onClick={() => setPaused(value => !value)}
            >
              {paused ? <Play size={17} /> : <Pause size={17} />}
            </button>
          )}
        </div>
      </section>
      <section
        id="how-it-works"
        className={styles.setup}
        aria-labelledby="setup-title"
      >
        <h2 id="setup-title" data-reveal>
          Choose your <em>device.</em>
        </h2>
        <p>
          Pick your player for download links and step-by-step pairing
          instructions.
        </p>
        <nav className={styles.players} aria-label="Device setup guides">
          {deviceGuides.map(({ id, name }) => (
            <Link
              key={id}
              href={guidePath(id)}
              prefetch={false}
              aria-label={name + " setup guide"}
            >
              <DeviceArt device={id} />
              {name} <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          ))}
        </nav>
        <p>
          Live TV requires a <a href="/pricing">screen plan</a>. Streaming
          shortcuts like Netflix and YouTube depend on the device and use your
          guests’ accounts.
        </p>
        <a href="/get-started#guest">
          Start TV setup <ArrowUpRight size={18} />
        </a>
      </section>
    </>
  );
}
