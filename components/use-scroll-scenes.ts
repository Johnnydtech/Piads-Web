"use client";

import { useEffect, useRef, useState } from "react";

function ease(value: number) {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}

// Each track has a single sticky child. CSS adds the travel distance only
// when the content fits. Manual navigation works without a scroll timeline.
export function useScrollScenes(count: number) {
  const track = useRef<HTMLElement>(null);
  const [index, select] = useState(0);
  useEffect(() => {
    const el = track.current!;
    const panel = el.firstElementChild as HTMLElement;
    const media = matchMedia(
      "(prefers-reduced-motion: no-preference) and (min-height: 640px)",
    );
    let frame = 0,
      last = -1,
      previous = -1;
    function render() {
      frame = 0;
      const travel = el.offsetHeight - panel.offsetHeight;
      if (!el.hasAttribute("data-scroll") || travel <= 0) return;
      const progress = Math.min(
        1,
        Math.max(0, -el.getBoundingClientRect().top / travel),
      );
      if (progress === previous) return;
      previous = progress;
      const scene = Math.min(count - 1, Math.floor(progress * count));
      const t = progress * count - scene;
      if (scene !== last) {
        select(scene);
        last = scene;
      }
      const up = ease(t / 0.34);
      const down = ease((1 - t) / 0.28);
      el.style.setProperty("--appear", String(ease((t - 0.08) / 0.55)));
      el.style.setProperty("--lift", String(up * down));
      el.style.setProperty(
        "--drift",
        String(
          (scene === 0 ? 0 : 1 - up) - (scene === count - 1 ? 0 : 1 - down),
        ),
      );
    }
    function request() {
      if (!frame) frame = requestAnimationFrame(render);
    }
    function measure() {
      previous = -1;
      const animate =
        media.matches && panel.offsetHeight <= window.innerHeight + 1;
      el.toggleAttribute("data-scroll", animate);
      if (!animate) el.removeAttribute("style");
      request();
    }
    const resize = new ResizeObserver(measure);
    resize.observe(panel);
    media.addEventListener("change", measure);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", request, { passive: true });
    measure();
    return () => {
      resize.disconnect();
      media.removeEventListener("change", measure);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", request);
      cancelAnimationFrame(frame);
    };
  }, [count]);
  return { track, index, select };
}
