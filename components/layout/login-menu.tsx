"use client";

import { useEffect, useId, useRef, type KeyboardEvent } from "react";
import {
  ArrowUpRight,
  ChevronDown,
  House,
  Megaphone,
  Monitor,
} from "lucide-react";
import { GUEST_URL } from "@/lib/app-downloads";
import { trackCta } from "@/lib/analytics";
import styles from "./site-shell.module.css";

const accounts = [
  {
    name: "Rental hosts",
    description: "Manage properties and guest guides",
    href: new URL("/sign-in", GUEST_URL).href,
    icon: House,
  },
  {
    name: "Venues & businesses",
    description: "Manage screens, playlists and schedules",
    href: process.env.NEXT_PUBLIC_APP_URL || "https://app.piads.co",
    icon: Monitor,
  },
  {
    name: "Advertisers",
    description: "Book screens and manage campaigns",
    href: new URL(
      "/sign-in",
      process.env.NEXT_PUBLIC_MARKET_URL || "https://market.piads.co",
    ).href,
    icon: Megaphone,
  },
];

export function LoginMenu({
  footer = false,
  onOpen,
}: {
  footer?: boolean;
  onOpen?: () => void;
}) {
  const id = useId();
  const root = useRef<HTMLDetailsElement>(null);
  const trigger = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // A phone can blur the summary before it delivers the tap to a link.
    // Dismiss only on a definite move outside the disclosure.
    const dismiss = (event: Event) => {
      if (root.current && !root.current.contains(event.target as Node))
        root.current.open = false;
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, []);

  function navigate(event: KeyboardEvent<HTMLDetailsElement>) {
    const { key, currentTarget } = event;
    const open = currentTarget.open;
    if (open && key === "Escape") {
      event.preventDefault();
      trigger.current?.focus();
      currentTarget.open = false;
      return;
    }
    if (
      key !== "ArrowDown" &&
      key !== "ArrowUp" &&
      !(open && (key === "Home" || key === "End"))
    )
      return;
    event.preventDefault();
    if (!open) {
      currentTarget.open = true;
    }
    const links = Array.from(panel.current!.querySelectorAll("a"));
    const index = links.indexOf(event.target as HTMLAnchorElement);
    const last = links.length - 1;
    if (key === "Home" || (index === -1 && key === "ArrowDown"))
      links[0].focus();
    else if (key === "End" || (index === -1 && key === "ArrowUp"))
      links[last].focus();
    else
      links[
        (index + (key === "ArrowDown" ? 1 : -1) + links.length) % links.length
      ].focus();
  }

  return (
    <details
      ref={root}
      className={styles.loginMenu}
      onKeyDown={navigate}
      onToggle={event => { if (event.currentTarget.open) onOpen?.(); }}
    >
      <summary ref={trigger} role="button" aria-controls={id}>
        Log in <ChevronDown size={14} aria-hidden />
      </summary>
      <div
        ref={panel}
        id={id}
        className={styles.loginPanel}
        role="group"
        aria-label="Log in to PiAds"
      >
        {accounts.map(({ name, description, href, icon: Icon }) => (
          <a
            key={name}
            href={href}
            onClick={() => {
              trackCta("Log in", footer ? "footer" : "header", {
                account: name,
              });
              if (root.current) root.current.open = false;
            }}
          >
            <Icon size={20} aria-hidden />
            <span>
              {name}
              <small>{description}</small>
            </span>
            <ArrowUpRight size={16} aria-hidden />
          </a>
        ))}
      </div>
    </details>
  );
}
