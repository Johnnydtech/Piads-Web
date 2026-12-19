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
import { LISTING_IMPORT } from "@/lib/guest-guide-start";
import { trackCta } from "@/lib/analytics";
import styles from "./host-room-hero.module.css";

type Props = {
  style: SampleStyle;
  onStyleChange: (style: SampleStyle) => void;
  onTourChange: (style: SampleStyle) => void;
  panelStyle: GuestPanelStyle;
  onPanelChange: (style: GuestPanelStyle) => void;
  guideUrl: string;
  onCreate: () => void;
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
          (height - 125) / room.offsetHeight,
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
    for (const node of [viewport, section, room]) observer.observe(node);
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
  style,
  onStyleChange,
  onTourChange,
  panelStyle,
  onPanelChange,
  guideUrl,
  onCreate,
}: Props) {
  const { story, stage, scene, intro, controls } = useRoomZoom(onTourChange);
  const dialog = useRef<HTMLDialogElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [paused, setPaused] = useState(false);
  const current = tour.findIndex((item) => item.key === style);
  const phoneUrl = `/airbnb-welcome-book-generator/guest-demo?style=${style}`;
  const step = (delta: number) => {
    const index = (current + delta + tour.length) % tour.length;
    onStyleChange(tour[index].key);
  };
  const expand = () => {
    dialog.current?.showModal();
    setExpanded(true);
    trackCta("See it in action", "hero", { style });
  };
  const remote = (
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
    <section className={styles.story} ref={story} aria-labelledby="hero-title">
      <div className={styles.stage} ref={stage}>
        <div
          className={styles.intro}
          ref={intro}
          onFocus={(event) => {
            if (event.target.matches(":focus-visible"))
              story.current?.scrollIntoView({ block: "start" });
          }}
        >
          <h1 id="hero-title">Welcome guests on TV</h1>
          <p>
            {LISTING_IMPORT
              ? "Turn your Airbnb link into a TV guide with your photos and local picks."
              : "Give guests Wi-Fi, house tips and local picks on the TV they already use."}
            {" "}Offer guest perks and earn from sponsors you approve.
          </p>
          <div className={styles.links}>
            <a href={guideUrl} onClick={onCreate}>
              Create a free guide <ArrowUpRight />
            </a>
            <a
              href={phoneUrl}
              onClick={() => trackCta("Try the phone guide", "hero", { style })}
            >
              <Smartphone /> Try the phone guide
            </a>
          </div>
          <p className={styles.note}>
            <a href="#pricing">How hosts earn</a> · <a href="#start-guide">{LISTING_IMPORT ? "Start with Airbnb" : "Preview Airbnb import"}</a>
          </p>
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
            <GuideScreen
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
            <button
              className={styles.screenTarget}
              type="button"
              aria-label="View guest guide on a larger TV"
              aria-haspopup="dialog"
              onClick={expand}
            />
          </div>
        </div>
        <div className={styles.controls} ref={controls}>
          {remote}
          <button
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
            {expanded && (
              <GuideScreen
                style={style}
                panelStyle={panelStyle}
                paused={paused}
              />
            )}
          </div>
          <div className={styles.dialogActions}>
            {remote}
            <a href={phoneUrl}>
              Open phone guide <ArrowUpRight />
            </a>
            <a href={guideUrl} onClick={onCreate}>
              Create a free guide <ArrowUpRight />
            </a>
          </div>
        </div>
      </dialog>
    </section>
  );
}
