
import { GUEST_URL } from "@/lib/app-downloads";
import { SignupLink } from "@/components/signup-link";
import Link from "next/link";
import { ArrowUpRight, Sun } from "lucide-react";
import { SeasonalMessage, ChristmasTrim } from "@/components/seasonal-brand";
import { Brand } from "./brand";
import { footerColumns } from "@/lib/navigation";
import styles from "./site-shell.module.css";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://app.piads.co";
export function Footer({ hostLanding, walkthrough }: { hostLanding?: boolean; walkthrough?: boolean }) {
  return (
    <footer className={styles.footer}>
      <ChristmasTrim />
      <div className={styles.footerIntro} data-reveal>
        <div>
          <Brand light />
          <p>
            <SeasonalMessage fallback="A little screen. A more memorable experience." />
            <br />
            For hosts, property managers, and places people gather.
          </p>
        </div>
        {walkthrough || hostLanding ? (
          <a className={styles.footerCta} href={walkthrough ? "#main-content" : "/get-started#guest"}>
            {walkthrough ? "Choose a setup guide" : "Set up PiAds Guest"} <ArrowUpRight size={20} />
          </a>
        ) : (
          <SignupLink href={`${APP_URL}/sign-up?role=venue_owner`} className={styles.footerCta}>
            Make every screen matter <ArrowUpRight size={20} />
          </SignupLink>
        )}
      </div>
      {hostLanding ? (
        <nav className={styles.hostLinks} aria-label="Host resources">
          <Link href="/airbnb-welcome-book-generator">Free welcome book</Link>
          <Link href="/devices">Supported devices</Link>
          <Link href="/pricing">Screen plans</Link>
          <Link href="/knowledge-base">Knowledge base</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/digital-signage-for">Other uses</Link>
          <Link href="/alternative-to">Compare PiAds</Link>
          <Link href="/about">About</Link>
        </nav>
      ) : (
        <div className={styles.footerColumns}>
          {footerColumns.map((column) => (
            <div data-reveal key={column.heading}>
              <h2>{column.heading}</h2>
              <ul>
                {column.links.map((link) => (
                  <li key={link.name}>
                    <Link href={link.href}>{link.name}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
      <div className={styles.footerBottom}>
        <span>© {new Date().getFullYear()} PiAds. All rights reserved.</span>
        <div>
          {!walkthrough && <Link href={hostLanding ? GUEST_URL : APP_URL}>Sign in</Link>}
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <span>
            Made for a warmer welcome <Sun size={14} />
          </span>
        </div>
      </div>
    </footer>
  );
}
