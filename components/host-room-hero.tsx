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
import { trackCta } from "@/lib/analytics";
import styles from "./host-room-hero.module.css";

type Props = {
  style: SampleStyle;
  onStyleChange: (style: SampleStyle) => void;
  panelStyle: GuestPanelStyle;
  onPanelChange: (style: GuestPanelStyle) => void;
  guideUrl: string;
  onCreate: () => void;
};

// Pin the room only while there's space to move in closer to the TV.
// All dimensions come from the unscaled frame so the QR and remote stay in view.
function useRoomZoom() {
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
    let travel = 0;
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
      const amount = progress * (2 - progress);
      const zoom = 1 + amount * (scale - 1);
      const y = shift * amount;
      room.style.transform = `translateY(${y}px) scale(${zoom})`;
      remote.style.transform = `translateY(${y + (zoom - 1) * halfHeight}px)`;
      copy.style.transform = `translateY(${-amount * 180}px)`;
      copy.style.opacity = String(Math.max(0, 1 - amount * 3));
      copy.style.pointerEvents = amount >= 1 / 3 ? "none" : "";
    };
    const scroll = () => {
      if (travel && !frame) frame = requestAnimationFrame(render);
    };
    const measure = () => {
      previous = -1;
      halfHeight = room.offsetHeight / 2;
      const height = Math.min(viewport.clientHeight, window.innerHeight);
      travel = section.clientHeight - viewport.clientHeight;
      scale = Math.max(
        1,
        Math.min(
          (viewport.clientWidth * 0.92) / room.offsetWidth,
          (height - 125) / room.offsetHeight,
        ),
      );
      shift = (height - room.offsetHeight) / 2 - 33 - room.offsetTop;
      if (frame) cancelAnimationFrame(frame);
      render();
    };
    const observer = new ResizeObserver(measure);
    for (const node of [viewport, section, room]) observer.observe(node);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", scroll);
    };
  }, []);
  return { story, stage, scene, intro, controls };
}

export function HostRoomHero({
  style,
  onStyleChange,
  panelStyle,
  onPanelChange,
  guideUrl,
  onCreate,
}: Props) {
  const { story, stage, scene, intro, controls } = useRoomZoom();
  const dialog = useRef<HTMLDialogElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [paused, setPaused] = useState(false);
  const current = SAMPLE_STYLES.findIndex((item) => item.key === style);
  const phoneUrl = `/airbnb-welcome-book-generator/guest-demo?style=${style}`;
  const step = (delta: number) => {
    const index =
      (current + delta + SAMPLE_STYLES.length) % SAMPLE_STYLES.length;
    onStyleChange(SAMPLE_STYLES[index].key);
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
      <span aria-live="polite">{SAMPLE_STYLES[current].title}</span>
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
          <h1 id="hero-title">Your guest guide, on TV</h1>
          <p>
            Welcome guests to your rental by name. Share Wi-Fi, checkout details
            and your favorite local spots with one scan.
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
            Free printable guide by email. TV display requires a{" "}
            <a href="/pricing">screen plan</a>.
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
