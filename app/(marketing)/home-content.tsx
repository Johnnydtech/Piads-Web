"use client";

import { useState } from "react";
import { trackOffer } from "@/lib/use-case-tracking";
import { trackCta } from "@/lib/analytics";
import { ArrowUpRight, Monitor, Plus, Minus } from "lucide-react";
import styles from "./stays.module.css";
import { ScanStory } from "@/components/scan-story";
import { HostRoomHero } from "@/components/host-room-hero";
import type { GuestPanelStyle } from "@/components/GuestPanelPicker";
import type { SampleStyle } from "./airbnb-welcome-book-generator/samples/sample-data";
import { PortfolioSection } from "@/components/portfolio-section";
import { HomeGuidePreview } from "@/components/home-guide-preview";
import { GUEST_FAQS } from "@/lib/guest-faqs";

export function HomeContent({
  useCaseLanding = false,
}: { useCaseLanding?: boolean } = {}) {
  const [tourStyle, setTourStyle] = useState<SampleStyle>("clay");
  const [chosenStyle, chooseStyle] = useState<SampleStyle | null>(null);
  const style = chosenStyle ?? tourStyle;
  const [panelStyle, setPanelStyle] = useState<GuestPanelStyle>("glass");
  const guideUrl = `/airbnb-welcome-book-generator?panel=${panelStyle}&theme=${style}`;
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className={styles.site} id="top">
      <HostRoomHero
        style={style}
        onStyleChange={chooseStyle}
        onTourChange={setTourStyle}
        panelStyle={panelStyle}
        onPanelChange={setPanelStyle}
        guideUrl={guideUrl}
        onCreate={() => {
          trackCta("Create your free welcome guide", "hero", { style });
          if (useCaseLanding)
            trackOffer("use_case_offer_open", "short-term-rentals", {
              location: "hero",
            });
        }}
      />

      <ScanStory theme={style} />
      <PortfolioSection />
      <HomeGuidePreview
        style={style}
        onStyleChange={chooseStyle}
        guideUrl={guideUrl}
      />

      <section
        className={`${styles.section} ${styles.faq}`}
        aria-labelledby="faq-title"
      >
        <div>
          <p className={styles.kicker}>COMMON QUESTIONS</p>
          <h2 id="faq-title">
            Hosting with <em>PiAds.</em>
          </h2>
          <a className={styles.textLink} href="/contact">
            Talk to a real person <ArrowUpRight size={18} />
          </a>
        </div>
        <div className={styles.faqItems}>
          {GUEST_FAQS.map(({ question, answer, href, linkLabel }, index) => (
            <div className={styles.faqItem} key={question}>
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

      <nav className={styles.moreLinks} aria-label="More about PiAds">
        <a href="/digital-signage-for">
          Explore other uses <ArrowUpRight size={16} />
        </a>
        <a href="/alternative-to">
          Compare PiAds <ArrowUpRight size={16} />
        </a>
      </nav>
      <section className={styles.finalCta}>
        <span className={styles.ctaIcon}>
          <Monitor size={28} />
        </span>
        <p className={styles.kicker}>YOUR FREE WELCOME BOOK</p>
        <h2>
          What should guests know
          <br />
          <em>before they arrive?</em>
        </h2>
        <a
          className={styles.buttonDark}
          href={guideUrl}
          onClick={() => {
            trackCta("Create your free welcome guide", "homepage_footer");
            if (useCaseLanding)
              trackOffer("use_case_offer_open", "short-term-rentals", {
                location: "footer",
              });
          }}
        >
          Create your free welcome guide <ArrowUpRight size={19} />
        </a>
        <p className={styles.ctaNote}>
          Verify your email to download the printable guide. No account needed.
        </p>
      </section>
    </div>
  );
}
