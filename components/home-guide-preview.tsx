"use client";

import { GuestPanelPicker, type GuestPanelStyle } from '@/components/GuestPanelPicker'
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { guideSource, LISTING_IMPORT, rememberGuideSource } from "@/lib/guest-guide-start";
import { ArrowUpRight, Check } from "lucide-react";
import { BookCollection } from "@/app/(marketing)/airbnb-welcome-book-generator/sample-experience";
import { SAMPLE_STYLES, sampleBook, type SampleStyle } from "@/app/(marketing)/airbnb-welcome-book-generator/samples/sample-data";
import { DEMO_WELCOME, SAMPLE_SPONSOR } from "@/app/(marketing)/airbnb-welcome-book-generator/demo";
import { WelcomeScreen } from "./welcome-screen";
import { trackCta } from "@/lib/analytics";
import styles from "./home-guide-preview.module.css";

const GUIDE_URL = "/airbnb-welcome-book-generator";

export function HomeGuidePreview({ style, onStyleChange, guideUrl, onCreate }: {
  style: SampleStyle;
  onStyleChange: (value: SampleStyle) => void;
  guideUrl: string;
  onCreate?: () => void;
}) {
  const router = useRouter();
  const [error, setError] = useState("");

  function startGuide(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = event.currentTarget.querySelector("input")!;
    let source: string;
    try {
      source = guideSource(input.value);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Check your rental address.");
      input.focus();
      return;
    }
    try {
      rememberGuideSource(source);
    } catch {
      setError("Allow browser storage to continue, or open the guide builder directly.");
      return;
    }
    trackCta("Create your free welcome guide", "homepage_preview", { style });
    onCreate?.();
    router.push(guideUrl);
  }

  const selected = SAMPLE_STYLES.find(item => item.key === style)!;
  const phoneUrl = `${GUIDE_URL}/guest-demo?style=${style}`;

  return (
    <section id="experience" className={styles.section} aria-labelledby="guide-preview-title">
      <div className={styles.heading} data-reveal>
        <h2 id="guide-preview-title">Make your free welcome guide</h2>
        <p>Give guests a printed copy of your house tips and local picks to keep on the coffee table.</p>
      </div>

      <div className={styles.showcase}>
        <div className={styles.collection} role="img" aria-label={`${selected.title}: matching printed welcome book and phone guide`}>
          <BookCollection style={style} />
        </div>
        <div className={styles.copy} id="start-guide" data-reveal>
          <h3>{LISTING_IMPORT ? "Start with your Airbnb link" : "Airbnb import preview"}</h3>
          <p className={styles.description}>
            {LISTING_IMPORT
              ? "With your permission, PiAds uses a listing photo for your TV background. No photo? We’ll look for a nearby landmark."
              : "Paste an Airbnb link and PiAds uses a listing photo for the TV. If there’s no photo, it looks for a nearby landmark."}
          </p>
          {!LISTING_IMPORT && (
            <>
              <div className={styles.examples} role="group" aria-label="Sample TV backgrounds">
                <figure>
                  <img src="/stays/coastal-retreat.webp" alt="" loading="lazy" />
                  <figcaption>Listing photo</figcaption>
                </figure>
                <figure>
                  <img src="/guest-demo/coast.jpg" alt="" loading="lazy" />
                  <figcaption>Nearby view</figcaption>
                </figure>
              </div>
              <p className={styles.availability}>Link import is off here. Enter your address to create a free guide with local picks and a nearby view.</p>
            </>
          )}
          <form action={guideUrl} onSubmit={startGuide} className={styles.start}>
            <label htmlFor="guide-source">{LISTING_IMPORT ? "Airbnb listing link or rental address" : "Rental address"}</label>
            <input id="guide-source" required minLength={3} maxLength={LISTING_IMPORT ? 2048 : 200}
              placeholder={LISTING_IMPORT ? "airbnb.com/rooms/… or street address" : "Street address, city and state"}
              data-ph-mask autoComplete="off" spellCheck={false} autoCapitalize="none"
              aria-invalid={!!error} aria-describedby={error ? "guide-source-error" : undefined}
              onChange={() => setError("")} />
            {error && <p role="alert" id="guide-source-error">{error} <a href={guideUrl}>Open guide builder</a></p>}
            <span>Choose a guide style</span>
            <div className={styles.styles} role="group" aria-label="Choose a preview style">
              {SAMPLE_STYLES.map(item => (
                <button key={item.key} type="button" aria-pressed={style === item.key} onClick={() => onStyleChange(item.key)}>
                  <span className={styles.swatch} data-style={item.key} aria-hidden="true" />{item.title}
                </button>
              ))}
            </div>
            <button type="submit" className={styles.primary}>Continue to my free guide <ArrowUpRight size={19} /></button>
          </form>
          <p className={styles.note}><Check size={15} /> Verify your email in the next step to get your PDF. No account needed.</p>
          <div className={styles.links}>
            <a href={`${GUIDE_URL}/samples?style=${style}`} onClick={() => trackCta("Browse the sample book", "homepage_preview", { style })}>Browse the sample book <ArrowUpRight size={16} /></a>
            <a href={phoneUrl} onClick={() => trackCta("Try the phone guide", "homepage_preview", { style })}>Try the phone guide <ArrowUpRight size={16} /></a>
          </div>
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
      sampleGuideUrl={`${(process.env.NEXT_PUBLIC_SITE_URL || "https://www.piads.co").replace(/\/$/, "")}${GUIDE_URL}/guest-demo?style=${style}`}
    />
  );
}
