"use client";

import { useState } from "react";
import { trackOffer } from "@/lib/use-case-tracking";
import { trackCta } from "@/lib/analytics";
import { ArrowUpRight, Plus, Minus } from "lucide-react";
import styles from "./stays.module.css";
import { usePhoneGuide } from "@/components/phone-guide";
import { RentalQuickStart } from "@/components/rental-quick-start";
import { ScanStory } from "@/components/scan-story";
import { HostRoomHero } from "@/components/host-room-hero";
import type { GuestPanelStyle } from "@/components/GuestPanelPicker";
import type { SampleStyle } from "./airbnb-welcome-book-generator/samples/sample-data";
import { PortfolioSection } from "@/components/portfolio-section";
import { RoomConnect } from "@/components/room-connect";
import { guestHandoff, type RoomPreview } from "@/lib/room-preview";
import { looksLikeListing, rememberGuideSource } from "@/lib/guest-guide-start";
import { GUEST_FAQS } from "@/lib/guest-faqs";

export function HomeContent({
  useCaseLanding = false,
}: { useCaseLanding?: boolean } = {}) {
  const [tourStyle, setTourStyle] = useState<SampleStyle>("clay");
  const [chosenStyle, chooseStyle] = useState<SampleStyle | null>(null);
  const style = chosenStyle ?? tourStyle;
  const [panelStyle, setPanelStyle] = useState<GuestPanelStyle>("glass");
  const [preview, setPreview] = useState<RoomPreview | null>(null);
  const phone = usePhoneGuide(preview, style);
  // Automatic TV slides shouldn't choose the sample shown in the phone tour.
  const walkthroughStyle = chosenStyle ?? "clay";
  const walkthrough = usePhoneGuide(preview, walkthroughStyle);
  const [loading, setLoading] = useState(false);
  const [source, setSource] = useState("");
  const [connecting, setConnecting] = useState(false);
  function showPreview(result: RoomPreview, input: string, location = "hero") {
    setSource(input);
    setPreview(result);
    trackCta(location === "hero" ? "Preview my TV" : "Find places", location, { style });
    if (useCaseLanding)
      trackOffer("use_case_offer_open", "short-term-rentals", {
        location,
      });
  }
  function connect() {
    if (!preview) return;
    trackCta("Put it on my TV", "hero");
    if (guestHandoff) setConnecting(true);
    else {
      // Use the standalone builder when this deployment has no matching Guest receiver.
      try {
        rememberGuideSource(source);
      } catch {
        /* The builder also accepts manual entry. */
      }
      location.assign(
        "/airbnb-welcome-book-generator?panel=" +
          panelStyle +
          "&theme=" +
          style,
      );
    }
  }
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className={styles.site} id="top">
      <HostRoomHero
        controller={phone}
        style={style}
        onStyleChange={chooseStyle}
        onTourChange={setTourStyle}
        panelStyle={panelStyle}
        onPanelChange={setPanelStyle}
        preview={preview}
        connect={connect}
        onChangeRental={() => {
          setPreview(null);
          setSource("");
        }}
        loading={loading}
        onLoading={setLoading}
        onReady={showPreview}
      />

      {preview && (
        <RoomConnect
          fromListing={looksLikeListing(source)}
          preview={preview}
          panel={panelStyle}
          open={connecting}
          close={() => setConnecting(false)}
        />
      )}
      <RentalQuickStart connect={preview ? connect : undefined} />
      <ScanStory
        controls={walkthrough}
        loading={loading}
        onLoading={setLoading}
        onReady={(result, input) => showPreview(result, input, "nearby")}
        key={preview ? "personal" : "sample"}
        theme={walkthroughStyle}
        preview={preview}
        connect={connect}
      />
      <PortfolioSection connect={preview ? connect : undefined} />

      <section
        className={`${styles.section} ${styles.faq}`}
        aria-labelledby="faq-title"
      >
        <div data-reveal>
          <p className={styles.kicker}>COMMON QUESTIONS</p>
          <h2 id="faq-title">
            Hosting with <em>PiAds.</em>
          </h2>
          <a className={styles.textLink} href="/contact">
            Contact PiAds support <ArrowUpRight size={18} />
          </a>
        </div>
        <div className={styles.faqItems}>
          {GUEST_FAQS.map(({ question, answer, href, linkLabel }, index) => (
            <div className={styles.faqItem} data-reveal key={question}>
              <h3>
                <button
                  type="button"
                  id={`question-${index}`}
                  aria-expanded={openFaq === index}
                  aria-controls={`answer-${index}`}
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                >
                  {question}
                  {openFaq === index ? <Minus size={19} /> : <Plus size={19} />}
                </button>
              </h3>
              <div
                id={`answer-${index}`}
                role="region"
                aria-labelledby={`question-${index}`}
                hidden={openFaq !== index}
              >
                <p>{answer}</p>
                {href && (
                  <a href={href}>
                    {linkLabel} <ArrowUpRight size={14} />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
