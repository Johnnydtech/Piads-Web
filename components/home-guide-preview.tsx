"use client";

import { GuestPanelPicker, type GuestPanelStyle } from '@/components/GuestPanelPicker'
import { useState } from "react";
import { ArrowUpRight, Check, FileText, Monitor, Smartphone } from "lucide-react";
import { BookCollection } from "@/app/(marketing)/airbnb-welcome-book-generator/sample-experience";
import { SAMPLE_STYLES, sampleBook, type SampleStyle } from "@/app/(marketing)/airbnb-welcome-book-generator/samples/sample-data";
import { DEMO_WELCOME, SAMPLE_SPONSOR } from "@/app/(marketing)/airbnb-welcome-book-generator/demo";
import { WelcomeScreen } from "./welcome-screen";
import { trackCta } from "@/lib/analytics";
import styles from "./home-guide-preview.module.css";

const GUIDE_URL = "/airbnb-welcome-book-generator";

export function HomeGuidePreview({ style, onStyleChange, guideUrl }: {
  style: SampleStyle;
  onStyleChange: (value: SampleStyle) => void;
  guideUrl: string;
}) {
  const selected = SAMPLE_STYLES.find(item => item.key === style)!;
  const phoneUrl = `${GUIDE_URL}/guest-demo?style=${style}`;

  return (
    <section id="experience" className={styles.section} aria-labelledby="guide-preview-title">
      <div className={styles.heading}>
        <h2 id="guide-preview-title">On paper and on their phones</h2>
        <p>Print a copy for the coffee table. Guests can scan the QR code on the TV to take your recommendations with them.</p>
      </div>

      <div className={styles.showcase}>
        <div className={styles.collection} role="img" aria-label={`${selected.title}: matching printed welcome book and phone guide`}>
          <BookCollection style={style} />
        </div>
        <div className={styles.copy}>
          <h3>Choose a guide style</h3>
          <div className={styles.styles} role="group" aria-label="Choose a preview style">
            {SAMPLE_STYLES.map(item => (
              <button key={item.key} type="button" aria-pressed={style === item.key} onClick={() => onStyleChange(item.key)}>
                <span className={styles.swatch} data-style={item.key} aria-hidden="true" />{item.title}
              </button>
            ))}
          </div>
          <p className={styles.description}>{selected.description}</p>
          <ul className={styles.features}>
            <li><FileText size={22} /><div><strong>A complete welcome book</strong><span>Seven pages for arrival, Wi-Fi, house essentials, local favorites and checkout.</span></div></li>
            <li><Smartphone size={22} /><div><strong>A guide in their pocket</strong><span>Scan from the TV for Wi-Fi, house notes and local favorites in the same style.</span></div></li>
            <li><Monitor size={22} /><div><strong>A welcome on the big screen</strong><span>Bring your guide into PiAds and connect a TV when you’re ready.</span></div></li>
          </ul>
          <div className={styles.links}>
            <a href={`${GUIDE_URL}/samples?style=${style}`} onClick={() => trackCta("Browse the sample book", "homepage_preview", { style })}>Browse the sample book <ArrowUpRight size={16} /></a>
            <a href={phoneUrl} onClick={() => trackCta("Try the phone guide", "homepage_preview", { style })}>Try the phone guide <ArrowUpRight size={16} /></a>
          </div>
          <a className={styles.primary} href={guideUrl} onClick={() => trackCta("Create your free welcome guide", "homepage_preview", { style })}>Create your free welcome guide <ArrowUpRight size={19} /></a>
          <p className={styles.note}><Check size={15} /> No account needed. Verify your email to get your PDF.</p>
        </div>
      </div>
    </section>
  );
}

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

export function GuideScreen({ style, panelStyle, paused, background }: {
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
          ? { ...pick, sponsored: true, name: SAMPLE_SPONSOR.business, blurb: 'Coffee with breakfast' }
          : pick),
      }}
      paused={paused}
      background={background}
      sampleGuideUrl={`https://www.piads.co${GUIDE_URL}/guest-demo?style=${style}`}
    />
  );
}
