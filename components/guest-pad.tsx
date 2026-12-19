"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CornerUpLeft,
  House,
  MapPin,
  Wifi,
  Play,
  Tv,
} from "lucide-react";
import { services, type Service, type RemoteView } from "@/lib/remote-view";
import s from "./guest-pad.module.css";

const apps = Object.keys(services) as Service[];
const directions = [
  ["Up", -3, ArrowUp],
  ["Left", -1, ArrowLeft],
  ["Right", 1, ArrowRight],
  ["Down", 3, ArrowDown],
] as const;
const shortcuts = [
  ["Back", "home", CornerUpLeft],
  ["Home", "home", House],
  ["Guide", "guides", Wifi],
  ["Explore", "nearby", MapPin],
] as const;

// Mirrors Guest's directional pad and shortcuts, scoped to this sample TV.
export function GuestPad({ choose }: { choose: (v: RemoteView) => void }) {
  const [selected, set] = useState(1);
  function move(delta: number) {
    set((i) => (i + delta + apps.length) % apps.length);
  }
  return (
    <div className={s.padPage}>
      <div className={s.controls}>
        <div
          className={s.pad}
          role="group"
          aria-label="Navigation"
          onKeyDown={(e) => {
            const arrow = directions.find(([name]) => e.key === "Arrow" + name);
            if (arrow) {
              e.preventDefault();
              move(arrow[1]);
            }
          }}
        >
          {directions.map(([label, step, Icon]) => (
            <button
              type="button"
              key={label}
              data-direction={label}
              aria-label={label}
              onClick={() => move(step)}
            >
              <Icon />
            </button>
          ))}
          <button
            className={s.ok}
            type="button"
            aria-label={"Preview " + services[apps[selected]]}
            onClick={() => choose(apps[selected])}
          >
            OK
          </button>
        </div>
        <div className={s.shortcuts}>
          {shortcuts.map(([name, view, Icon]) => (
            <button key={name} onClick={() => choose(view)}>
              <Icon />
              {name}
            </button>
          ))}
        </div>
      </div>
      <p>
        Open on TV <span>Preview</span>
      </p>
      <div className={s.apps}>
        {apps.map((app, i) => (
          <button
            key={app}
            data-service={app}
            data-selected={selected === i}
            onClick={() => choose(app)}
          >
            {services[app]}
          </button>
        ))}
      </div>
    </div>
  );
}

export function StreamPreview({
  service,
  tv,
  choose,
}: {
  service: Service;
  tv: boolean;
  choose: (v: RemoteView) => void;
}) {
  return (
    <div className={s.stream} data-screen={tv}>
      <div className={s.scenery}>
        <span>
          <Play fill="currentColor" /> {services[service]} · Preview
        </span>
        <strong>A morning by the coast</strong>
        <div className={s.timeline} />
      </div>
      {!tv && (
        <>
          <p>Streaming preview</p>
          <button onClick={() => choose("home")}>
            <Tv size={18} /> Return to PiAds
          </button>
        </>
      )}
    </div>
  );
}
