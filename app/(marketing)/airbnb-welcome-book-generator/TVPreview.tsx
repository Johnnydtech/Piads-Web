"use client";

import { useState } from "react";
import { ArrowUpRight, Pause, Play } from "lucide-react";
import { WelcomeScreen, type WelcomeScreenData } from "@/components/welcome-screen";
import { DEMO_WELCOME } from "./demo";
import { sampleBook, type SampleStyle } from "./samples/sample-data";
import s from "./tv-preview.module.css";

export default function TVPreview({ theme, screen }: { theme: SampleStyle; screen?: WelcomeScreenData }) {
  const [paused, setPaused] = useState(false);
  const sample = sampleBook(theme);
  // Generated drafts stay in this tab. Only ever encode the public example.
  const guide = "/airbnb-welcome-book-generator/guest-demo?style=" + theme;
  const data = screen || {
    ...DEMO_WELCOME,
    property_name: sample.propertyName,
    background_url: sample.photo || null,
    picks: sample.picks,
  };
  return (
    <figure className={s.preview} aria-label={screen ? "Your TV welcome" : "Sample TV welcome"}>
      <div className={s.frame}>
        <div className={s.display}>
          <WelcomeScreen
            data={{ ...data, guest_panel_style: "glass", streaming: true }}
            willow
            paused={paused}
            sampleGuideUrl={"https://www.piads.co" + guide}
          />
        </div>
      </div>
      <figcaption className={s.caption}>
        <a href={guide} target="_blank" rel="noopener noreferrer">
          Open sample phone guide <ArrowUpRight size={15} />
        </a>
        {data.picks?.length ? (
          <button type="button" onClick={() => setPaused((v) => !v)}>
            {paused ? <Play size={13} /> : <Pause size={13} />} {paused ? "Play" : "Pause"}
            <span className="sr-only"> recommendations</span>
          </button>
        ) : null}
      </figcaption>
    </figure>
  );
}
