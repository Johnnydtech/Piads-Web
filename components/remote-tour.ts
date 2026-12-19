"use client";
import { useEffect, useRef, useState } from "react";
import type { RemoteView } from "@/lib/remote-view";

// The animation previews views locally. It never issues a command to a paired phone.
export const chapters = [
  [
    "home",
    "One scan.",
    "Your phone is the remote.",
    "Scan the code on the TV or try the phone here.",
  ],
  [
    "remote",
    "Take control.",
    "Right from your phone.",
    "Use the arrows and OK to choose an app, or jump straight to the guide.",
  ],
  [
    "youtube",
    "Movie night.",
    "One tap back.",
    "Guests can open supported apps and return to PiAds without scanning again.",
  ],
  [
    "guides",
    "The house guide.",
    "Always at hand.",
    "Check the house rules and checkout time without searching through messages.",
  ],
  [
    "wifi",
    "Getting online?",
    "Copy the password.",
    "Guests can find the network and copy its password into Wi-Fi settings.",
  ],
  [
    "nearby",
    "Step outside.",
    "Find a local favorite.",
    "Explore the places around your rental, right from the sofa.",
  ],
  [
    "offer",
    "Breakfast nearby.",
    "A little extra.",
    "Open the bakery offer and show the code at the counter.",
  ],
  [
    "home",
    "Back home.",
    "Ready to explore?",
    "Try the remote yourself or browse the neighborhood below.",
  ],
] as const satisfies readonly (readonly [RemoteView, string, string, string])[];

const ease = (n: number) => {
  const t = Math.min(1, Math.max(0, n));
  return t * t * (3 - 2 * t);
};

export function useRemoteTour(manual: boolean) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    const el = track.current!;
    const stage = el.firstElementChild as HTMLElement;
    const motion = matchMedia(
      "(prefers-reduced-motion: no-preference) and (min-height: 640px) and (min-width: 320px)",
    );
    let frame = 0,
      previous = -1,
      lastOffset = NaN;
    const render = () => {
      frame = 0;
      const travel = el.offsetHeight - stage.offsetHeight;
      if (travel <= 0) return;
      const offset = -el.getBoundingClientRect().top;
      const clamped = Math.max(-stage.offsetHeight, Math.min(offset, travel));
      if (clamped === lastOffset) return;
      lastOffset = clamped;
      const progress = Math.max(0, Math.min(1, offset / travel));
      const entry = 1 - ease(-offset / stage.offsetHeight / 0.78);
      const value = progress * chapters.length;
      const step = Math.min(chapters.length - 1, Math.floor(value));
      const fraction = value - step;
      if (previous !== step) {
        previous = step;
        setIndex(step);
      }
      // Lift the active panel, hold it still to read, then tuck it back in.
      const depth =
        step === 0 || step === chapters.length - 1
          ? 0
          : ease(fraction / 0.31) * ease((1 - fraction) / 0.26);
      const zoom = entry * (1 - ease(value / 0.51));
      const style = el.style;
      style.setProperty(
        "--tap",
        String(ease((fraction - 0.29) / 0.26) * ease((0.85 - fraction) / 0.18)),
      );
      style.setProperty("--depth", String(depth));
      style.setProperty("--pair", String(zoom));
      style.setProperty("--enter", String(entry));
      style.setProperty("--played", String(0.1 + 0.81 * fraction));
      style.setProperty(
        "--read",
        String(
          0.66 +
            0.34 *
              (step === 0 ? 1 : ease(fraction / 0.19)) *
              (step === chapters.length - 1 ? 1 : ease((1 - fraction) / 0.17)),
        ),
      );
      style.setProperty("--tour-progress", String(progress));
    };
    const resize = () => {
      lastOffset = NaN;
      tick();
    };
    const tick = () => {
      if (!frame) frame = requestAnimationFrame(render);
    };
    function sync() {
      lastOffset = NaN;
      const active = motion.matches && !manual;
      const before = el.getBoundingClientRect();
      const oldTravel = el.offsetHeight - stage.offsetHeight;
      el.dataset.play = String(active);
      setRunning(active);
      window.removeEventListener("scroll", tick);
      if (active) {
        window.addEventListener("scroll", tick, { passive: true });
        render();
      } else {
        cancelAnimationFrame(frame);
        frame = 0;
        previous = -1;
        setIndex(0);
        el.removeAttribute("style");
        // A person taking over should stay at the same spot on the page.
        if (before.top < 0 && oldTravel > 0)
          window.scrollBy({
            top: Math.max(-oldTravel, before.top),
            behavior: "instant",
          });
      }
    }
    sync();
    motion.addEventListener("change", sync);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", sync);
      window.removeEventListener("scroll", tick);
      window.removeEventListener("resize", resize);
    };
  }, [manual]);
  return { track, index, running: running && !manual };
}
