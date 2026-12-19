"use client";

import { useEffect, useRef } from "react";
import { QRCodeSVG } from "qrcode.react";
import { ArrowUpRight, ScanLine, Wifi, MapPin, Clock3 } from "lucide-react";
import { SAMPLE_SPONSOR } from "@/app/(marketing)/airbnb-welcome-book-generator/demo";
import { sampleBook, type SampleStyle } from "@/app/(marketing)/airbnb-welcome-book-generator/samples/sample-data";
import s from "./scan-story.module.css";

export function ScanStory({ theme }: { theme: SampleStyle }) {
  const root = useRef<HTMLElement>(null);
  const book = sampleBook(theme);
  const path = "/airbnb-welcome-book-generator/guest-demo?style=" + theme;
  useEffect(() => {
    const section = root.current!;
    const stage = section.firstElementChild!;
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    let frame = 0;
    function paint() {
      frame = 0;
      const bounds = section.getBoundingClientRect();
      const distance = bounds.height - stage.clientHeight;
      const unit = (v: number) => Math.max(0, Math.min(1, v));
      const progress = motion.matches && distance > 1 ? unit(-bounds.top / distance) : 1;
      const reveal = unit((progress - 0.2) / 0.48);
      section.style.setProperty("--reveal", String(reveal * reveal * (3 - 2 * reveal)));
      section.style.setProperty("--scan", String(unit(progress * 3)));
      section.style.setProperty("--offer", String(unit((progress - 0.64) / 0.25)));
    }
    function update() { if (!frame) frame = requestAnimationFrame(paint); }
    const size = new ResizeObserver(update);
    size.observe(section);
    size.observe(stage);
    motion.addEventListener("change", update);
    window.addEventListener("scroll", update, { passive: true });
    paint();
    return () => {
      size.disconnect();
      motion.removeEventListener("change", update);
      window.removeEventListener("scroll", update);
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <section className={s.story} ref={root} aria-labelledby="scan-title">
      <div className={s.stage}>
        <div className={s.layout}>
          <div className={s.copy}>
            <span><ScanLine size={19} /> Guest guide preview</span>
            <h2 id="scan-title">From the TV to <em>their phone.</em></h2>
            <p>One scan opens Wi-Fi, checkout notes and nearby places. A guest who spots the bakery on TV can bring its breakfast offer along.</p>
            <a href={path}>Explore the sample guide <ArrowUpRight size={18} /></a>
          </div>
          <div className={s.devices} aria-hidden="true">
            <div className={s.tv}>
              <img src={book.photo || undefined} alt="" />
              <div><strong>{book.propertyName}</strong><span>Scan for the guest guide</span></div>
              <div className={s.code}><QRCodeSVG value={"https://www.piads.co" + path} size={224} marginSize={4} /></div>
            </div>
            <div className={s.phone}>
              <div className={s.content}>
                <img src={book.photo || undefined} alt="" />
                <strong>{book.propertyName}</strong>
                <div className={s.dock}><Wifi /> Wi-Fi <Clock3 /> Stay <MapPin /> Explore</div>
                <div className={s.nearby}>
                  Nearby
                  <div className={s.pick}>
                    <img src={SAMPLE_SPONSOR.photo_url} alt="" />
                    <small>Sponsored</small>
                    <b>{SAMPLE_SPONSOR.business}</b>
                    <p>{SAMPLE_SPONSOR.caption}</p>
                  </div>
                </div>
              </div>
              <div className={s.lens}>
                <img src={book.photo || undefined} alt="" />
                <div><QRCodeSVG value={"https://www.piads.co" + path} size={224} marginSize={4} /></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
