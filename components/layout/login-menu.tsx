"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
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
    href: GUEST_URL,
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
  const [open, setOpen] = useState(false);
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  const initialFocus = useRef<"first" | "last" | null>(null);
  useEffect(() => {
    if (!open) return;
    if (initialFocus.current) {
      panel.current
        ?.querySelector<HTMLAnchorElement>(`a:${initialFocus.current}-child`)
        ?.focus();
      initialFocus.current = null;
    }
    const dismiss = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);

  function show() {
    trigger.current?.focus();
    onOpen?.();
    setOpen(true);
  }

  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    const { key } = event;
    if (open && key === "Escape") {
      event.preventDefault();
      trigger.current?.focus();
      setOpen(false);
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
      initialFocus.current = key === "ArrowUp" ? "last" : "first";
      show();
      return;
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
    <div
      ref={root}
      className={styles.loginMenu}
      onKeyDown={navigate}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node))
          setOpen(false);
      }}
    >
      <button
        type="button"
        ref={trigger}
        aria-controls={id}
        aria-expanded={open}
        onClick={() => (open ? setOpen(false) : show())}
      >
        Log in <ChevronDown size={14} aria-hidden />
      </button>
      <div
        ref={panel}
        id={id}
        className={styles.loginPanel}
        hidden={!open}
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
              setOpen(false);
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
    </div>
  );
}
