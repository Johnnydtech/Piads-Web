"use client";

import { GuestPanelPicker, type GuestPanelStyle } from '@/components/GuestPanelPicker'
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { sampleBook, type SampleStyle } from "@/app/(marketing)/airbnb-welcome-book-generator/samples/sample-data";
import { DEMO_WELCOME, SAMPLE_SPONSOR } from "@/app/(marketing)/airbnb-welcome-book-generator/demo";
import { WelcomeScreen } from "./welcome-screen";
import styles from "./home-guide-preview.module.css";

const GUIDE_URL = "/airbnb-welcome-book-generator";

export function GuestTVSample({ style, panelStyle, onPanelChange }: {
  style: SampleStyle;
  panelStyle: GuestPanelStyle;
  onPanelChange: (value: GuestPanelStyle) => void;
}) {
  const [paused, setPaused] = useState(false);
  const phoneUrl = `${GUIDE_URL}/guest-demo?style=${style}`;
  return (
    <div className={styles.tvStory}>
      <div className={styles.tvCopy}>
        <p className={styles.eyebrow}>FROM THEIR FIRST HELLO TO THEIR NEXT ADVENTURE</p>
        <h3 id="tv-sample-title">The TV welcomes.<br /><em>The guide goes with them.</em></h3>
        <p>A personal hello, checkout details and a scrolling row of local favorites. Try the QR code to open this sample on your phone.</p>
        <a href={phoneUrl}>Open the sample phone guide <ArrowUpRight size={16} /></a>
        <p className={styles.note}>The PDF is free. Live TV setup requires a PiAds account and a screen plan. <a href="/pricing">See screen options.</a></p>
      </div>
      <div className={styles.tvExample}>
        <GuestPanelPicker value={panelStyle} onChange={onPanelChange} />
        <div className={styles.tv}>
          <GuideScreen style={style} panelStyle={panelStyle} paused={paused} />
        </div>
        <div className={styles.caption}>
          <span>Fictional property & local favorites · Real guide templates</span>
          <button type="button" aria-pressed={paused} onClick={() => setPaused(value => !value)}>{paused ? "Resume TV preview" : "Pause TV preview"}</button>
        </div>
      </div>
    </div>
  );
}

export function GuideScreen({ style, panelStyle, paused, background, remoteUrl, onPick }: {
  remoteUrl?: string | null;
  onPick?: (index:number)=>void;
  background?: React.ReactNode;
  style: SampleStyle;
  panelStyle: GuestPanelStyle;
  paused: boolean;
}) {
  const book = sampleBook(style);
  return (
    <WelcomeScreen
      data={{
        ...DEMO_WELCOME,
        guest_panel_style: panelStyle,
        property_name: book.propertyName,
        welcome_message: book.message,
        checkout_text: book.checkout,
        background_url: book.photo || null,
        streaming: true,
        picks: book.picks.map(pick => pick.place_id === 'demo-bakery'
          ? { ...pick, sponsored: true, name: SAMPLE_SPONSOR.business, blurb: SAMPLE_SPONSOR.caption }
          : pick),
      }}
      paused={paused}
      background={background}
      onPick={onPick}
      remote={remoteUrl!==undefined}
      guideUrl={remoteUrl}
      sampleGuideUrl={`${(process.env.NEXT_PUBLIC_SITE_URL || "https://www.piads.co").replace(/\/$/, "")}${GUIDE_URL}/guest-demo?style=${style}`}
    />
  );
}
