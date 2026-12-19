"use client";
import { useState, useRef, useEffect } from "react";
import { ArrowUpRight, MapPin, Star } from "lucide-react";
import { SAMPLE_SPONSOR } from "@/app/(marketing)/airbnb-welcome-book-generator/demo";
import type { SampleStyle } from "@/app/(marketing)/airbnb-welcome-book-generator/samples/sample-data";
import type { RoomPreview } from "@/lib/room-preview";
import { GuideScreen } from "./home-guide-preview";
import { WelcomeScreen } from "./welcome-screen";
import { StayRemote, TVView, type Controls } from "./stay-remote";
import { chapters, useRemoteTour } from "./remote-tour";
import { useScrollScenes } from "./use-scroll-scenes";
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
  const { track, index, running } = useRemoteTour(!!controls.manual);
  const [view, title, subtitle, detail] = chapters[running ? index : 0];
  // The scroll preview shows a readable excerpt. Manual controls always use
  // the complete guide, including every recommendation.
  const screen = running
    ? {
        ...controls,
        view,
        guide: {
          ...controls.guide,
          house_notes: controls.guide.house_notes.slice(0, 2),
          picks: controls.guide.picks.slice(0, 3),
        },
      }
    : controls;
  const sponsor = useScrollScenes(1);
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
      <div ref={track} className={s.track}>
        <section
          className={s.story}
          data-chapter={index}
          id="guest-remote"
          tabIndex={-1}
          aria-labelledby="remote-title"
          data-ph-mask
        >
          <div className={s.stage} data-home={screen.view === "home"}>
            <div className={s.lead}>
              <div className={s.words}>
                <h2 id="remote-title">
                  {title} <em>{subtitle}</em>
                </h2>
                <p>
                  {running
                    ? detail
                    : "Tap the controls on the phone to change what’s on screen."}
                </p>
              </div>
              <div className={s.tv}>
                {preview ? (
                  <WelcomeScreen
                    data={preview.tv}
                    guideUrl={controls.url}
                    remote
                    paused={screen.view !== "home"}
                  />
                ) : (
                  <GuideScreen
                    style={theme}
                    panelStyle="glass"
                    remoteUrl={controls.url}
                    paused={screen.view !== "home"}
                  />
                )}
                <TVView controls={screen} />
              </div>
            </div>
            <div className={s.device}>
              <StayRemote controls={screen} touring={running} />
            </div>
            {running && (
              <div className={s.tourLine}>
                <span aria-hidden="true">
                  0{index + 1} / 0{chapters.length}
                </span>
                <div aria-hidden="true" />
                <a href="#guest-neighborhood">
                  Skip to local picks <ArrowUpRight size={15} />
                </a>
              </div>
            )}
          </div>
        </section>
      </div>
      <section
        className={s.local}
        id="guest-neighborhood"
        aria-labelledby="local-title"
        data-ph-mask
      >
        <section
          className={s.spotlight}
          ref={sponsor.track}
          aria-label="Sample sponsor"
        >
          <div className={s.showcase}>
            <div className={s.heading}>
              <div>
                <h2 id="local-title">
                  A local <em>favorite.</em>
                </h2>
                <p>
                  A guest spots the bakery on TV. At breakfast, they show the
                  offer on their phone for a free coffee.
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
            <button
              className={s.bakery}
              aria-haspopup="dialog"
              onClick={() => select(0)}
            >
              <span className={s.pastry}>
                <img src={SAMPLE_SPONSOR.photo_url} alt="" loading="lazy" />
                <span>Sponsored · Sample offer</span>
              </span>
              <span className={s.ticket}>
                <span>
                  {SAMPLE_SPONSOR.business} <ArrowUpRight size={20} />
                </span>
                <strong>{SAMPLE_SPONSOR.caption}</strong>
                <span>
                  Show at the counter <b>{SAMPLE_SPONSOR.code}</b>
                </span>
              </span>
            </button>
          </div>
        </section>
        {picks.length > 1 && (
          <div className={s.places}>
            <h3>More places nearby</h3>
            <div className={s.grid}>
              {picks.slice(1).map((pick, i) => (
                <button
                  key={pick.place_id}
                  className={s.tile}
                  aria-haspopup="dialog"
                  onClick={() => select(i + 1)}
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
                  </span>
                  <strong>
                    {pick.name}
                    <ArrowUpRight />
                  </strong>

                  <span>
                    {!!pick.rating && (
                      <>
                        <Star size={14} fill="currentColor" />{" "}
                        {pick.rating}{" "}
                      </>
                    )}
                    {pick.blurb}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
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
