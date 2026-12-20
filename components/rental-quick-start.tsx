"use client";

import { useEffect, useRef } from "react";
import { ArrowUpRight, Check } from "lucide-react";
import { LISTING_IMPORT } from "@/lib/guest-guide-start";
import { guestOrigin } from "@/lib/room-preview";
import s from "./rental-quick-start.module.css";

export function RentalQuickStart({ connect }: { connect?: () => void }) {
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const el = list.current!;
    if (!window.IntersectionObserver) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.dataset.shown = "true";
        observer.disconnect();
      },
      { threshold: 0.2 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="quick-start" className={s.start} aria-labelledby="quick-title">
      <h2 id="quick-title">
        Get started in <em>three steps</em>
      </h2>
      <ol ref={list} role="list">
        <li aria-current={!connect ? "step" : undefined}>
          <span aria-hidden="true">{connect ? <Check size={20} /> : 1}</span>
          <div>
            <a
              href="#start-guide"
              onClick={(event) => {
                const field = document.getElementById("rental-source");
                if (
                  !field ||
                  event.metaKey ||
                  event.ctrlKey ||
                  event.shiftKey ||
                  event.altKey
                )
                  return;
                // Native fragment navigation would move focus off the field again.
                event.preventDefault();
                document
                  .getElementById("start-guide")
                  ?.scrollIntoView({ behavior: "instant" });
                field.focus({ preventScroll: true });
              }}
            >
              {connect
                ? "Review your preview"
                : LISTING_IMPORT
                  ? "Paste your Airbnb link"
                  : "Enter your address"}
              <ArrowUpRight />
            </a>
            <p>
              {LISTING_IMPORT && !connect
                ? "Or enter your rental address to preview your TV and local picks."
                : "Check your welcome screen and nearby recommendations."}
            </p>
          </div>
        </li>
        <li aria-current={connect ? "step" : undefined}>
          <span aria-hidden="true">2</span>
          <div>
            {connect ? (
              <button id="connect-rental-preview" type="button" onClick={connect}>
                Sign up for free <ArrowUpRight />
              </button>
            ) : (
              <a href={guestOrigin + "/sign-in?mode=signup"}>
                Sign up for free <ArrowUpRight />
              </a>
            )}
            <p>
              {connect
                ? "Verify your email to bring this preview into PiAds Guest."
                : "Create a PiAds Guest account to save and edit your guide."}
            </p>
          </div>
        </li>
        <li>
          <span aria-hidden="true">3</span>
          <div>
            <a href="#how-it-works">
              Connect your TV and earn <ArrowUpRight />
            </a>
            <p>
              Pair your TV with the code on screen. Opt in to earn from local
              sponsors you approve.
            </p>
          </div>
        </li>
      </ol>
    </section>
  );
}
