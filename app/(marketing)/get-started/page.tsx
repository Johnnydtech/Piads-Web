"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight, ChevronDown, Expand, Home, Megaphone, Monitor, Search, X } from "lucide-react";
import { AMAZON_APPSTORE_URL, APPLE_TV_URL, APP_STORE_URL, GOOGLE_PLAY_URL, GUEST_URL, WEB_PLAYER_URL } from "@/lib/app-downloads";
import { DeviceArt } from "@/components/device-art";
import { deviceGuides, guidePath, type PlayerDevice } from "@/lib/device-guides";
import { guides, type Audience } from "./walkthrough";
import styles from "./setup.module.css";

const audiences = Object.keys(guides) as Audience[];
const icons = { guest: Home, venues: Monitor, advertisers: Megaphone };
const players: Record<PlayerDevice, [string, string]> = {
  "fire-tv": ["Amazon Appstore", AMAZON_APPSTORE_URL],
  "apple-tv": ["App Store", APPLE_TV_URL],
  "android-tv": ["Google Play", GOOGLE_PLAY_URL],
  chromecast: ["Google Play", GOOGLE_PLAY_URL],
  "raspberry-pi": ["Request an image", "/contact"],
  browser: ["Open player", WEB_PLAYER_URL],
};

function Walkthrough({ audience }: { audience: Audience }) {
  const { steps, title } = guides[audience];
  const list = useRef<HTMLOListElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState<number | null>(null);

  useEffect(() => {
    const viewer = dialog.current;
    if (zoom === null || !viewer) return;
    viewer.showModal();
    // Center the active form when the full screenshot is wider than a phone.
    const focus = audience === "guest" && zoom < 3 ? 0.74 : 0.5;
    viewer.scrollLeft = viewer.scrollWidth * focus - viewer.clientWidth / 2;
  }, [zoom, audience]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 861px)");
    function update() {
      if (!desktop.matches || !list.current) return;
      const headings = Array.from(list.current.children);
      const focus = window.innerHeight * 0.38;
      const index = headings.findIndex(el => el.getBoundingClientRect().top > focus);
      setActive(index < 0 ? headings.length - 1 : Math.max(0, index - 1));
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  function screenshot(i: number) {
    const step = steps[i];
    return (
      <button className={styles.shot} aria-label={"Enlarge screenshot of " + step.title}
        onClick={() => setZoom(i)}>
        <img key={step.image} src={step.image} width={step.size[0]} height={step.size[1]} alt={step.alt} loading={i ? "lazy" : "eager"} />
        <span><Expand size={17} /></span>
      </button>
    );
  }

  return (
    <section aria-labelledby="walk-title" className={styles.walk}>
      <div>
        <h2 id="walk-title">{title}</h2>
        <ol ref={list} className={styles.list}>
          {steps.map(({ title, text, action }, i) => (
            <li key={title} data-active={active === i}>
              <h3>
                <button className={styles.jump} onClick={e => {
                  e.currentTarget.closest("li")?.scrollIntoView({ block: "start" });
                }}>
                  <span>{i + 1}</span>{title}
                </button>
                <span className={styles.inline}>{i + 1}. {title}</span>
              </h3>
              <p>{text}</p>
              <div className={styles.inline}>{screenshot(i)}</div>
              {action && <a className={i ? styles.link : styles.primary} href={action[1]}
                {...(action[1].startsWith("https:") ? { target: "_blank", rel: "noreferrer" } : {})}>
                {action[0]}{action[1].startsWith("#") ? <ArrowDown size={17} /> : <ArrowUpRight size={17} />}
              </a>}
            </li>
          ))}
        </ol>
      </div>
      <figure className={styles.stage}>
        {screenshot(active)}
        <figcaption><span>Step {active + 1} of {steps.length}</span> {steps[active].title}</figcaption>
      </figure>
      {zoom !== null && <dialog ref={dialog} onClose={() => setZoom(null)} className={styles.dialog} aria-label={steps[zoom].title}
        onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
        <div>
          <strong>{steps[zoom].title}</strong>
          <button onClick={() => dialog.current?.close()} aria-label="Close screenshot"><X /></button>
        </div>
        <img src={steps[zoom].image} alt={steps[zoom].alt} />
      </dialog>}
    </section>
  );
}

function Devices({ venue }: { venue: boolean }) {
  return (
    <section id="devices" className={styles.section}>
      <h2 data-reveal>Choose your TV or player</h2>
      <p>Open the setup guide for your device, or go straight to the player.</p>
      <ul className={styles.devices}>
        {deviceGuides.map(({ name, id }) => (
          <li key={id} data-reveal>
            <a href={guidePath(id)} aria-label={name + " setup guide"}>
              <DeviceArt device={id} size="guide" />
              <span>{name} <ArrowUpRight size={16} /></span>
            </a>
            <a href={players[id][1]} target="_blank" rel="noreferrer">{players[id][0]}</a>
          </li>
        ))}
      </ul>
      {venue && <a href={APP_STORE_URL} className={styles.link}>Manage screens on iPhone or iPad <ArrowUpRight size={17} /></a>}
    </section>
  );
}

export default function GetStartedPage() {
  const [audience, setAudience] = useState<Audience>("guest");
  const [search, setSearch] = useState("");
  const [anchor, setAnchor] = useState("");

  useEffect(() => {
    function navigate() {
      const hash = location.hash.slice(1);
      const role = audiences.find(key => key === hash || Object.entries(guides[key].help)
        .some(([section, topics]) => hash === section || topics.some(([id]) => id === hash)));
      if (role || !hash) setAudience(role || "guest");
      if (hash === "devices") setAudience(current => current === "advertisers" ? "guest" : current);
      setSearch("");
      setAnchor(hash);
    }
    navigate();
    window.addEventListener("hashchange", navigate);
    return () => window.removeEventListener("hashchange", navigate);
  }, []);

  useEffect(() => {
    if (!anchor) return;
    const target = document.getElementById(anchor);
    if (target instanceof HTMLDetailsElement) target.open = true;
    target?.scrollIntoView({ block: "start" });
  }, [anchor]);

  const query = search.trim().toLowerCase();
  const groups = Object.entries(guides[audience].help).map(([id, topics]) => ({
    id, items: topics.filter(([, title, answer]) => (title + " " + answer).toLowerCase().includes(query)),
  }));

  return (
    <div className={styles.root}>
      <div className={styles.wrap}>
        <div className={styles.intro} data-reveal>
          <h1>Get started with PiAds</h1>
          <nav aria-label="Choose a setup guide" className={styles.roles}>
            {audiences.map(id => {
              const Icon = icons[id];
              return <a key={id} href={"#" + id} id={id} aria-current={audience === id ? "page" : undefined}>
                <Icon size={18} />{guides[id].label}
              </a>;
            })}
          </nav>
        </div>
        <Walkthrough key={audience} audience={audience} />
        {audience !== "advertisers" && <Devices venue={audience === "venues"} />}
        <section id="help" className={styles.section}>
          <h2 data-reveal>Help for {guides[audience].label.toLowerCase()}</h2>
          <label className={styles.search}>
            <Search size={20} />
            <input type="search" aria-label="Search answers" placeholder="Search answers" value={search}
              onChange={e => setSearch(e.target.value)} />
          </label>
          {groups.every(group => !group.items.length) && <p role="status">No matching answers. <button onClick={() => setSearch("")}>Clear search</button></p>}
          {groups.map(({ id, items }) => (
            <div key={id} id={id}>
              {items.map(([key, title, answer]) => (
                <details id={key} key={key}>
                  <summary>{title}<ChevronDown size={18} /></summary>
                  <p>{answer}</p>
                  {key === "guest-sign-in" && <a href={GUEST_URL} className={styles.link}>Open Guest <ArrowUpRight size={16} /></a>}
                  {key === "guest-print" && <a href="/airbnb-welcome-book-generator" className={styles.link}>Create a free guide <ArrowUpRight size={16} /></a>}
                  {key === "device-setup" && <a href="#devices" className={styles.link}>TV setup guides <ArrowUpRight size={16} /></a>}
                </details>
              ))}
            </div>
          ))}
          <div className={styles.support}>
            <a className={styles.link} href="/knowledge-base">Knowledge base <ArrowUpRight size={17} /></a>
            <a className={styles.link} href="/contact">Contact support <ArrowUpRight size={17} /></a>
          </div>
        </section>
      </div>
    </div>
  );
}
