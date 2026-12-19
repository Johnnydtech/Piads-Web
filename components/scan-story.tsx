"use client";
import { useState, useRef, useEffect } from "react";
import { ArrowUpRight, MapPin, Star } from "lucide-react";
import { SAMPLE_SPONSOR } from "@/app/(marketing)/airbnb-welcome-book-generator/demo";
import type { SampleStyle } from "@/app/(marketing)/airbnb-welcome-book-generator/samples/sample-data";
import type { RoomPreview } from "@/lib/room-preview";
import { GuideScreen } from "./home-guide-preview";
import { WelcomeScreen } from "./welcome-screen";
import StayBook from "./stay-book";
import type { PhoneGuide } from "./phone-guide";
import { useGuideTour } from "./guide-tour";
import { useScrollScenes } from "./use-scroll-scenes";
import { RoomSource } from "./room-source";
import { Neighborhood } from "./neighborhood";
import s from "./scan-story.module.css";

export function ScanStory({
  theme,
  preview,
  connect,
  controls,
  loading,
  onLoading,
  onReady,
}: {
  loading: boolean;
  onLoading: (value: boolean) => void;
  onReady: (result: RoomPreview, source: string) => void;
  theme: SampleStyle;
  preview: RoomPreview | null;
  connect: () => void;
  controls: PhoneGuide;
}) {
  const [manual, takeOver] = useState(false);
  const { track, index, running, scenes, compact } = useGuideTour(manual);
  const [view, title, subtitle, detail] = scenes[running ? index : 0];
  const sponsor = useScrollScenes(1);
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, select] = useState<number | null>(null);
  function showPlaces(result: RoomPreview, source: string) {
    const form = document.getElementById("nearby-address");
    const inView =
      form &&
      form.getBoundingClientRect().bottom >= 0 &&
      form.getBoundingClientRect().top < innerHeight;
    onReady(result, source);
    if (inView)
      requestAnimationFrame(() => {
        const results = document.getElementById("nearby-picks");
        results?.focus({ preventScroll: true });
        results?.scrollIntoView({ block: "start", behavior: "instant" });
      });
  }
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
          id="guest-phone"
          tabIndex={-1}
          aria-labelledby="guide-tour-title"
          data-ph-mask
        >
          <div className={s.stage} data-home={index === 0}>
            <div className={s.lead}>
              <div className={s.words}>
                <h2 id="guide-tour-title">
                  {running ? (
                    <>
                      {title} <em>{subtitle}</em>
                    </>
                  ) : (
                    <>
                      Try the <em>phone guide</em>
                    </>
                  )}
                </h2>
                <p>
                  {running
                    ? detail
                    : "Try Wi-Fi, open the guest book, then browse nearby recommendations."}
                </p>
              </div>
              {!compact && (
                <div className={s.tv}>
                  {preview ? (
                    <WelcomeScreen
                      data={preview.tv}
                      guideUrl={controls.url}
                      paused={false}
                    />
                  ) : (
                    <GuideScreen
                      style={theme}
                      panelStyle="glass"
                      phoneUrl={controls.url}
                      paused={false}
                    />
                  )}
                </div>
              )}
            </div>
            <div className={s.device}>
              <StayBook
                guide={controls.guide}
                demo
                tour={running ? view : undefined}
                onInteract={() => takeOver(true)}
              />
            </div>
            {running && (
              <div className={s.tourLine}>
                <span aria-hidden="true">
                  0{index + 1} / 0{scenes.length}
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
        <section
          id="nearby-picks"
          className={s.places}
          tabIndex={-1}
          aria-labelledby="nearby-title"
        >
          <div className={s.finder}>
            <div>
              <h3 id="nearby-title">
                {preview && picks.length > 1
                  ? "Your local picks"
                  : "What’s nearby?"}
              </h3>
              <p>
                {!preview
                  ? "No Airbnb link? Use your rental address."
                  : picks.length > 1
                    ? "These places are in your TV and phone previews."
                    : "We couldn’t find nearby places here. Try a different street address and city."}
              </p>
            </div>
            {preview && picks.length > 1 ? (
              <a href="#start-guide">
                See my TV preview <ArrowUpRight size={18} />
              </a>
            ) : (
              <RoomSource
                loading={loading}
                onLoading={onLoading}
                onReady={showPlaces}
              />
            )}
          </div>
          {!preview && (
            <p className={s.caption}>
              Sample picks for {controls.guide.property_name}
            </p>
          )}
          {picks.length > 1 && (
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
          )}
        </section>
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
