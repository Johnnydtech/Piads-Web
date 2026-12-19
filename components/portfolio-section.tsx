"use client";

import { DeviceArt } from "./device-art";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { trackCta } from "@/lib/analytics";
import { deviceGuides, guidePath } from "@/lib/device-guides";
import styles from "./portfolio-section.module.css";

export function PortfolioSection() {
  return (
    <>
      <section
        id="pricing"
        className={styles.earn}
        aria-labelledby="revenue-title"
      >
        <div id="property-managers" className={styles.copy}>
          <span id="for-hosts">Local sponsorships</span>
          <h2 id="revenue-title">
            A local favorite.
            <br />
            <em>A share for you.</em>
          </h2>
          <p>
            Say the bakery pays $100 to feature its breakfast offer. With a 70%
            share, you earn $70 after PiAds verifies the placement on your TV.
          </p>
          <p>
            You choose which sponsors appear at each rental. Their offers stay
            in the local picks below your welcome message.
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
            <svg
              className={styles.ring}
              viewBox="0 0 100 100"
              aria-hidden="true"
            >
              <circle
                cx="50"
                cy="50"
                r="47"
                pathLength="100"
                stroke="#718c7e"
                strokeDasharray="29.5 70.5"
                strokeDashoffset="-70"
              />
              <circle
                cx="50"
                cy="50"
                r="47"
                pathLength="100"
                stroke="var(--lime)"
                strokeDasharray="69.5 100"
              />
            </svg>
            <span>Your share</span>
            <strong>$70</strong>
            <span>PiAds receives $30</span>
          </div>
          <figcaption>
            Example split for a $100 placement. Earnings vary.
          </figcaption>
        </figure>
      </section>
      <section
        id="how-it-works"
        className={styles.setup}
        aria-labelledby="setup-title"
      >
        <h2 id="setup-title">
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
