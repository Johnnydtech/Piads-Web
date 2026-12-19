"use client";
import { useState, useRef, useEffect } from "react";
import { ArrowUpRight, MapPin, Star } from "lucide-react";
import { SAMPLE_SPONSOR } from "@/app/(marketing)/airbnb-welcome-book-generator/demo";
import type { SampleStyle } from "@/app/(marketing)/airbnb-welcome-book-generator/samples/sample-data";
import type { RoomPreview } from "@/lib/room-preview";
import { GuideScreen } from "./home-guide-preview";
import { WelcomeScreen } from "./welcome-screen";
import { StayRemote, TVView, type Controls } from "./stay-remote";
import { Neighborhood } from "./neighborhood";
import s from "./scan-story.module.css";

export function ScanStory({
  theme,
  preview,
  connect,
  controls,
}: {
  theme: SampleStyle;
  preview: RoomPreview | null;
  connect: () => void;
  controls: Controls;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, select] = useState<number | null>(null);
  const picks = [
    {
      place_id: "demo-bakery",
      photo_url: SAMPLE_SPONSOR.photo_url,
      name: SAMPLE_SPONSOR.business,
      blurb: SAMPLE_SPONSOR.caption,
      rating: null,
      credit: "",
    },
    ...controls.guide.picks,
  ];
  useEffect(() => {
    if (selected !== null) dialog.current?.showModal();
  }, [selected]);
  return (
    <>
      <section
        className={s.story}
        id="guest-remote"
        tabIndex={-1}
        aria-labelledby="remote-title"
        data-ph-mask
      >
        <div className={s.lead}>
          <div className={s.words}>
            <h2 id="remote-title">
              One scan. <em>Your phone is the remote.</em>
            </h2>
            <p>
              Scan the code on the TV or try the phone here. Tap Guides, Wi-Fi
              or Nearby to change what’s on screen.
            </p>
          </div>
          <div className={s.tv} data-reveal>
            {preview ? (
              <WelcomeScreen
                data={preview.tv}
                guideUrl={controls.url}
                remote
                paused={controls.view !== "home"}
              />
            ) : (
              <GuideScreen
                style={theme}
                panelStyle="glass"
                remoteUrl={controls.url}
                paused={controls.view !== "home"}
              />
            )}
            <TVView controls={controls} />
          </div>
        </div>
        <div className={s.device} data-reveal>
          <StayRemote controls={controls} />
        </div>
      </section>
      <section
        className={s.local}
        id="guest-neighborhood"
        aria-labelledby="local-title"
        data-ph-mask
      >
        <div className={s.heading}>
          <div>
            <h2 id="local-title">
              Around <em>the neighborhood.</em>
            </h2>
            <p>
              Tap a place to see the details. Local sponsors can offer your
              guests a perk to show at the counter.
            </p>
          </div>
          {preview ? (
            <button onClick={connect}>
              Put it on my TV <ArrowUpRight />
            </button>
          ) : (
            <a href="#start-guide">
              Preview my rental <ArrowUpRight />
            </a>
          )}
        </div>
        <div className={s.grid}>
          {picks.map((pick, i) => (
            <button
              key={pick.place_id}
              className={s.tile}
              data-reveal
              aria-haspopup="dialog"
              onClick={() => select(i)}
            >
              <span className={s.pic}>
                <MapPin />
                {pick.photo_url && (
                  <img
                    src={pick.photo_url}
                    alt=""
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.currentTarget.hidden = true;
                    }}
                  />
                )}
                {pick.credit && <small>{pick.credit} · Google Maps</small>}
                {i === 0 && <b>Sponsored · Sample offer</b>}
              </span>
              <strong>
                {pick.name}
                <ArrowUpRight />
              </strong>
              {i === 0 ? (
                <span>{pick.blurb}</span>
              ) : (
                <span>
                  {!!pick.rating && (
                    <>
                      <Star size={14} fill="currentColor" /> {pick.rating}{" "}
                    </>
                  )}
                  {pick.blurb}
                </span>
              )}
            </button>
          ))}
        </div>
        <dialog
          ref={dialog}
          aria-label="Place details"
          onClose={() => select(null)}
          onClick={(e) => {
            if (e.target === dialog.current) dialog.current.close();
          }}
        >
          {selected !== null && (
            <Neighborhood
              picks={picks}
              initial={selected}
              close={() => dialog.current?.close()}
            />
          )}
        </dialog>
      </section>
    </>
  );
}
