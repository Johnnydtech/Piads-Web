"use client";
import { useEffect, useRef, useState } from "react";
import type { BookStep } from "./stay-book";
export const chapters = [
  [
    "wifi",
    "One scan.",
    "Wi-Fi first.",
    "Guests scan the TV code to see the network and password on their phone.",
  ],
  [
    "wifi",
    "Copy the password.",
    "Join in Settings.",
    "Guests connect in their phone’s Wi-Fi settings, then return to the same page.",
  ],
  [
    "guides",
    "Open the guest book.",
    "Feel at home.",
    "Your welcome, house notes and checkout details stay together on their phone.",
  ],
  [
    "nearby",
    "Your favorite places.",
    "A tap away.",
    "Share the places you recommend. Guests open directions straight from the guide.",
  ],
  [
    "offer",
    "Breakfast nearby.",
    "A guest perk.",
    "A labeled bakery offer sits alongside your picks. Guests can show the code at breakfast.",
  ],
  [
    "nearby",
    "Out the door.",
    "Guide in hand.",
    "Guests keep your local picks on their phone. Try the guide or explore the neighborhood below.",
  ],
] as const satisfies readonly (readonly [BookStep, string, string, string])[];
// The TV has just filled the phone viewport. Follow it with one scene per tab.
const phoneChapters = [
  [
    "wifi",
    "One scan.",
    "Wi-Fi first.",
    "Guests scan the code on your TV to get the Wi-Fi password.",
  ],
  [
    "guides",
    "Inside the",
    "guest book",
    "Your house notes and checkout details stay on their phone.",
  ],
  [
    "nearby",
    "Explore",
    "nearby",
    "Tap a local pick for directions or the bakery for a sample offer.",
  ],
] as const;

const ease = (n: number) => {
  const t = Math.min(1, Math.max(0, n));
  return t * t * (3 - 2 * t);
};

export function useGuideTour(manual: boolean) {
  const track = useRef<HTMLDivElement>(null);
  const [compact, setCompact] = useState(false);
  const [index, setIndex] = useState(0);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    const el = track.current!;
    const stage = el.firstElementChild as HTMLElement;
    const small = matchMedia("(max-width: 760px)");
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
      const count = small.matches ? phoneChapters.length : chapters.length;
      const value = progress * count;
      const step = Math.min(count - 1, Math.floor(value));
      const fraction = value - step;
      if (previous !== step) {
        previous = step;
        setIndex(step);
      }
      // Lift the active panel, hold it still to read, then tuck it back in.
      const depth =
        step === 0 || step === count - 1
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

      style.setProperty(
        "--read",
        String(
          0.66 +
            0.34 *
              (step === 0 ? 1 : ease(fraction / 0.19)) *
              (step === count - 1 ? 1 : ease((1 - fraction) / 0.17)),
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
      setCompact(small.matches);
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
    small.addEventListener("change", sync);
    motion.addEventListener("change", sync);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(frame);
      small.removeEventListener("change", sync);
      motion.removeEventListener("change", sync);
      window.removeEventListener("scroll", tick);
      window.removeEventListener("resize", resize);
    };
  }, [manual]);
  const scenes = compact ? phoneChapters : chapters;
  return {
    track,
    scenes,
    compact,
    index: Math.min(index, scenes.length - 1),
    running: running && !manual,
  };
}
