"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Maximize,
  Pause,
  Play,
  Smartphone,
  X,
} from "lucide-react";
import {
  SAMPLE_STYLES,
  type SampleStyle,
} from "@/app/(marketing)/airbnb-welcome-book-generator/samples/sample-data";
import { GuestPanelPicker, type GuestPanelStyle } from "./GuestPanelPicker";
import { GuideScreen } from "./home-guide-preview";
import { RoomSource } from "./room-source";
import { Discovery, Neighborhood } from "./neighborhood";
import { WelcomeScreen } from "./welcome-screen";
import type { RoomPreview } from "@/lib/room-preview";
import { type PhoneGuide } from "./phone-guide";
import { sampleBook } from "@/app/(marketing)/airbnb-welcome-book-generator/samples/sample-data";
import { SAMPLE_SPONSOR } from "@/app/(marketing)/airbnb-welcome-book-generator/demo";
import { trackCta } from "@/lib/analytics";
import styles from "./host-room-hero.module.css";

type Props = {
  controller: PhoneGuide;
  style: SampleStyle;
  onStyleChange: (style: SampleStyle) => void;
  onTourChange: (style: SampleStyle) => void;
  panelStyle: GuestPanelStyle;
  onPanelChange: (style: GuestPanelStyle) => void;
  preview: RoomPreview | null;
  loading: boolean;
  onLoading: (value: boolean) => void;
  onReady: (result: RoomPreview, source: string) => void;
  onChangeRental: () => void;
  connect: () => void;
};

const tour = ["clay", "forest", "coast"].map(
  (key) => SAMPLE_STYLES.find((item) => item.key === key)!,
);

// Pin the room only while there's space to move in closer to the TV.
// All dimensions come from the unscaled frame so the QR and remote stay in view.
function useRoomZoom(onTourChange: Props["onTourChange"]) {
  const story = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const controls = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = story.current!;
    const viewport = stage.current!;
    const room = scene.current!;
    const copy = intro.current!;
    const remote = controls.current!;
    let frame = 0;
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    let travel = 0;
    let pinned = false;
    let lastSlide = -1;
    let shift = 0;
    let scale = 1;
    let halfHeight = 0;
    let previous = -1;
    const render = () => {
      frame = 0;
      const progress = travel
        ? Math.min(
            1,
            Math.max(0, -section.getBoundingClientRect().top / travel),
          )
        : 0;
      if (progress === previous) return;
      previous = progress;
      const slide = Math.min(
        tour.length - 1,
        Math.floor(progress * tour.length),
      );
      if (slide !== lastSlide) {
        lastSlide = slide;
        onTourChange(tour[slide].key);
      }
      // Let the last design settle in the close-up before the room scrolls away.
      const t = Math.min(1, progress / 0.83);
      const amount = t * t * (3 - 2 * t);
      const zoom = 1 + amount * (scale - 1);
      const y = shift * amount;
      room.style.transform = `translateY(${y}px) scale(${zoom})`;
      remote.style.transform = `translateY(${y + (zoom - 1) * halfHeight}px)`;
      const fade = pinned ? Math.min(1, progress * 3.8) : 0;
      copy.style.transform = `translateY(${-fade * 140}px)`;
      copy.style.opacity = String(1 - fade);
      copy.style.pointerEvents = fade === 1 ? "none" : "";
    };
    const scroll = () => {
      if (travel && !frame) frame = requestAnimationFrame(render);
    };
    const measure = () => {
      previous = -1;
      halfHeight = room.offsetHeight / 2;
      const height = Math.min(viewport.clientHeight, window.innerHeight);
      const runway = section.clientHeight - viewport.clientHeight;
      pinned = runway > 0;
      // On phones the TV moves up with the page. Finish the tour while
      // the entire frame is still visible, without adding sticky scroll.
      travel = motion.matches ? runway || room.offsetTop * 0.9 : 0;
      scale = Math.max(
        1,
        Math.min(
          (viewport.clientWidth * 0.94) / room.offsetWidth,
          (height - 164) / room.offsetHeight,
        ),
      );
      if (pinned) {
        shift = (height - room.offsetHeight) / 2 - 33 - room.offsetTop;
      } else {
        // Share the available space above and below the frame on short screens.
        const below =
          viewport.clientHeight - remote.offsetTop - remote.offsetHeight - 16;
        const above = room.offsetTop - copy.offsetTop - copy.offsetHeight - 20;
        scale = Math.min(
          scale,
          1 + Math.max(0, below + above) / room.offsetHeight,
        );
        const growth = (scale - 1) * halfHeight;
        shift = Math.min(growth, below - growth);
      }
      if (frame) cancelAnimationFrame(frame);
      render();
    };
    const observer = new ResizeObserver(measure);
    for (const node of [viewport, section, room, copy, remote])
      observer.observe(node);
    motion.addEventListener("change", measure);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      motion.removeEventListener("change", measure);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", scroll);
    };
  }, [onTourChange]);
  return { story, stage, scene, intro, controls };
}

export function HostRoomHero({
  controller,
  style,
  onStyleChange,
  onTourChange,
  panelStyle,
  onPanelChange,
  preview,
  loading,
  onLoading,
  onReady,
  onChangeRental,
  connect,
}: Props) {
  const { story, stage, scene, intro, controls } = useRoomZoom(onTourChange);
  const arrival = useRef<AbortController | null>(null);
  useEffect(() => () => arrival.current?.abort(), []);
  const dialog = useRef<HTMLDialogElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [paused, setPaused] = useState(false);
  const current = tour.findIndex((item) => item.key === style);
  const phoneUrl = "#guest-phone";
  const picks =
    preview?.phone.picks ??
    sampleBook(style).picks.map((pick) =>
      pick.place_id === "demo-bakery"
        ? {
            ...pick,
            name: SAMPLE_SPONSOR.business,
            blurb: SAMPLE_SPONSOR.caption,
          }
        : pick,
    );
  const places = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<number | null>(null);
  function openPlace(index: number) {
    setSelected(index);
  }
  useEffect(() => {
    if (selected !== null) places.current?.showModal();
  }, [selected]);
  function showPhone() {
    arrival.current?.abort();
    dialog.current?.close();
    const section = document.getElementById("guest-phone");
    section?.scrollIntoView({
      block: "center",
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
    section?.focus({ preventScroll: true });
  }
  function setup() {
    dialog.current?.close();
    connect();
  }
  function edit() {
    dialog.current?.close();
    onChangeRental();
    requestAnimationFrame(() => {
      story.current?.scrollIntoView({ block: "start", behavior: "instant" });
      document.getElementById("rental-source")?.focus({ preventScroll: true });
    });
  }
  function ready(result: RoomPreview, source: string, wantPhone: boolean) {
    arrival.current?.abort();
    const before = scene.current?.getBoundingClientRect().top;
    onReady(result, source);
    if (wantPhone) {
      requestAnimationFrame(showPhone);
      return;
    }
    setPaused(false);
    const controller = new AbortController();
    arrival.current = controller;
    const { signal } = controller;
    const cancel = () => controller.abort();
    // Let the visitor take over at any time, including during the opening dissolve.
    for (const event of [
      "wheel",
      "touchstart",
      "pointerdown",
      "keydown",
      "pagehide",
    ])
      window.addEventListener(event, cancel, { passive: true, signal });
    // Hiding the mobile keyboard can resize the viewport after submission.
    const width = innerWidth;
    window.addEventListener(
      "resize",
      () => {
        if (width !== innerWidth) cancel();
      },
      { signal },
    );
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    motion.addEventListener("change", cancel, { signal });
    let frame = requestAnimationFrame(() => {
      const section = story.current,
        viewport = stage.current,
        room = scene.current;
      if (!section || !viewport || !room || signal.aborted) return;
      const start = window.scrollY;
      const runway = section.clientHeight - viewport.clientHeight;
      const rect = room.getBoundingClientRect();
      if (!motion.matches) {
        room.scrollIntoView({ block: "center", behavior: "instant" });
        cancel();
        return;
      }
      if (
        rect.bottom < 0 ||
        section.getBoundingClientRect().top > innerHeight
      ) {
        cancel();
        return;
      }
      // Bridge the layout change when the listing form becomes a property name.
      const delta = (before ?? rect.top) - rect.top;
      for (const node of [room, controls.current]) {
        const move = node?.animate(
          [{ translate: "0 " + delta + "px" }, { translate: "0 0" }],
          { duration: 1050, easing: "cubic-bezier(.22,.68,.28,1)" },
        );
        signal.addEventListener("abort", () => move?.cancel(), { once: true });
      }
      const target =
        runway > 0
          ? start + section.getBoundingClientRect().top + runway * 0.85
          : Math.max(
              0,
              start + rect.top + rect.height / 2 - innerHeight * 0.46,
            );
      const began = performance.now();
      function glide(now: number) {
        if (signal.aborted) return;
        const t = Math.min(1, Math.max(0, (now - began - 260) / 2550));
        // The TV already eases its scale as the room scrolls.
        const progress = runway > 0 ? t : t * t * (3 - 2 * t);
        if (t > 0)
          window.scrollTo({
            top: start + (target - start) * progress,
            behavior: "instant",
          });
        if (t < 1) frame = requestAnimationFrame(glide);
        else cancel();
      }
      frame = requestAnimationFrame(glide);
    });
    signal.addEventListener("abort", () => cancelAnimationFrame(frame), {
      once: true,
    });
  }
  const personalScreen = (large: boolean) =>
    preview && (
      <div className={styles.personal} data-ph-mask>
        <WelcomeScreen
          data={{ ...preview.tv, guest_panel_style: panelStyle }}
          paused={paused || selected !== null || (!large && expanded)}
          onPick={openPlace}
          guideUrl={controller.url}
        />
        {preview.credit && (
          <span className={styles.credit}>{preview.credit} · Google Maps</span>
        )}
      </div>
    );
  const step = (delta: number) => {
    const index = (current + delta + tour.length) % tour.length;
    onStyleChange(tour[index].key);
  };
  const expand = () => {
    dialog.current?.showModal();
    setExpanded(true);
    trackCta("See it in action", "hero", { style });
  };
  const remote = preview ? (
    <div className={styles.personalRemote}>
      <button type="button" className={styles.action} onClick={setup}>
        Put it on my TV <ArrowUpRight />
      </button>
      <button
        type="button"
        aria-label="Try the phone guide"
        title="Try the phone guide"
        onClick={showPhone}
      >
        <Smartphone />
      </button>
      <button
        type="button"
        aria-label={paused ? "Resume local favorites" : "Pause local favorites"}
        onClick={() => setPaused(!paused)}
      >
        {paused ? <Play /> : <Pause />}
      </button>
    </div>
  ) : (
    <div
      className={styles.remote}
      role="group"
      aria-label="TV preview controls"
    >
      <button
        type="button"
        aria-label="Previous guide style"
        onClick={() => step(-1)}
      >
        <ChevronLeft />
      </button>
      <span aria-live="polite">
        {tour[current].title}
        <span className={styles.steps} aria-hidden="true">
          {tour.map((item) => (
            <i key={item.key} data-active={item.key === style} />
          ))}
        </span>
      </span>
      <button
        type="button"
        aria-label="Next guide style"
        onClick={() => step(1)}
      >
        <ChevronRight />
      </button>
      <button
        type="button"
        aria-label={paused ? "Resume local favorites" : "Pause local favorites"}
        onClick={() => setPaused(!paused)}
      >
        {paused ? <Play /> : <Pause />}
      </button>
    </div>
  );

  return (
    <section
      id="start-guide"
      className={styles.story}
      ref={story}
      aria-labelledby="hero-title"
    >
      <div className={styles.stage} ref={stage}>
        <div
          className={styles.intro}
          ref={intro}
          onFocus={(event) => {
            if (
              event.target.matches(":focus-visible") &&
              matchMedia("(min-width: 900px)").matches
            )
              story.current?.scrollIntoView({ block: "start" });
          }}
        >
          <h1 id="hero-title">Welcome guests on TV</h1>
          <p aria-live="polite">
            {preview
              ? preview.tv.property_name
              : "Preview your welcome screen and phone guide for free."}
          </p>
          {preview ? (
            <div className={styles.options}>
              <button onClick={edit}>Change rental</button>
              <button onClick={showPhone}>
                <Smartphone /> Try the phone guide
              </button>
            </div>
          ) : (
            <RoomSource
              onReady={ready}
              loading={loading}
              onLoading={onLoading}
              phoneUrl={phoneUrl}
            />
          )}
        </div>

        <div className={styles.scene} ref={scene}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/stays/willow-room.webp"
            alt=""
            width={1672}
            height={941}
            fetchPriority="high"
            className={styles.photo}
          />
          <div className={styles.tv}>
            {preview ? (
              personalScreen(false)
            ) : (
              <GuideScreen
                phoneUrl={controller.url}
                onPick={openPlace}
                style={style}
                panelStyle={panelStyle}
                paused={paused || expanded}
                background={
                  <div className={styles.artwork} aria-hidden="true">
                    {tour.map(({ key, art }, index) => (
                      // Keep one clock, QR and marquee running throughout the transition.
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={key}
                        alt=""
                        src={art}
                        fetchPriority={index === 0 ? "high" : "low"}
                        data-visible={index <= current}
                        data-current={key === style}
                      />
                    ))}
                  </div>
                }
              />
            )}

            {loading && <Discovery />}
            <button
              disabled={loading}
              className={styles.screenTarget}
              type="button"
              aria-label="View guest guide on a larger TV"
              aria-haspopup="dialog"
              onClick={expand}
            />
          </div>
        </div>
        <div className={styles.controls} ref={controls}>
          {preview && (
            <button
              className={styles.cue}
              type="button"
              onClick={() => {
                arrival.current?.abort();
                document.getElementById("quick-start")?.scrollIntoView({
                  behavior: matchMedia("(prefers-reduced-motion: reduce)")
                    .matches
                    ? "instant"
                    : "smooth",
                });
              }}
              aria-label="See the three setup steps"
            >
              <svg viewBox="0 0 68 64" fill="none" aria-hidden="true">
                <path
                  pathLength="1"
                  d="M5 5C28 3 46 12 45 23C44 34 25 32 27 23C29 14 61 18 53 55M41 43Q48 49 53 58Q59 49 65 45"
                />
              </svg>
            </button>
          )}
          {remote}
          <button
            disabled={loading}
            type="button"
            className={styles.expand}
            aria-label="Expand TV preview"
            aria-haspopup="dialog"
            onClick={expand}
          >
            <Maximize />
          </button>
        </div>
      </div>
      <dialog
        className={styles.dialog}
        ref={dialog}
        aria-label="Guest TV preview"
        onClose={() => setExpanded(false)}
      >
        <div>
          <div className={styles.toolbar}>
            <GuestPanelPicker value={panelStyle} onChange={onPanelChange} />
            <button
              type="button"
              aria-label="Close TV preview"
              onClick={() => dialog.current?.close()}
            >
              <X />
            </button>
          </div>
          <div className={styles.largeScreen}>
            {expanded &&
              (preview ? (
                personalScreen(true)
              ) : (
                <GuideScreen
                  phoneUrl={controller.url}
                  onPick={openPlace}
                  style={style}
                  panelStyle={panelStyle}
                  paused={paused}
                />
              ))}
          </div>
          <div className={styles.dialogActions}>
            {remote}
            {!!picks.length && (
              <button onClick={() => openPlace(0)}>Nearby places</button>
            )}
            {!preview && (
              <a href={phoneUrl} onClick={() => dialog.current?.close()}>
                Try the phone guide <ArrowUpRight />
              </a>
            )}
            <button className={styles.action} onClick={edit}>
              {preview ? "Change rental" : "Preview my rental"}
            </button>
          </div>
        </div>
      </dialog>
      <dialog
        ref={places}
        className={styles.placeDialog}
        aria-label="Nearby places"
        onClose={() => setSelected(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) places.current?.close();
        }}
      >
        {selected !== null && (
          <Neighborhood
            initial={selected}
            picks={picks}
            close={() => places.current?.close()}
          />
        )}
      </dialog>
    </section>
  );
}
