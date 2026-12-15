import { useEffect, useRef } from "react";

export const clamp = (n, min = 0, max = 1) => Math.min(max, Math.max(min, n));

/** How far n has got between two points, eased at both ends. */
export function between(n, from, to) {
  const t = clamp((n - from) / (to - from));
  return t * t * (3 - 2 * t);
}

export const prefersStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Calls draw(progress) while the element is near the screen. Progress is 0 when its top reaches the
 * top of the window and 1 when its bottom reaches the bottom; it runs past both so things can enter
 * and leave. The value trails the scrollbar slightly, which smooths out mouse-wheel steps.
 */
export default function useScrub(ref, draw) {
  const latest = useRef(draw);
  latest.current = draw;

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const still = prefersStill();
    let shown = null;
    let drawn = null;
    let size = 0;
    let last = 0;
    let frame = 0;

    const tick = (now) => {
      frame = requestAnimationFrame(tick);
      const box = node.getBoundingClientRect();
      const vh = window.innerHeight;
      const target = -box.top / Math.max(box.height - vh, vh);
      const ease = 1 - Math.exp(-(now - last) / 90);
      last = now;
      // Jumps (a nav link, a reload halfway down) go straight there.
      shown = shown === null || still || Math.abs(target - shown) > 0.8 ? target : shown + (target - shown) * ease;
      if (Math.abs(target - shown) < 0.0004) shown = target;
      const area = window.innerWidth * 10000 + vh;
      if (shown === drawn && area === size) return;
      latest.current(shown, shown - (drawn ?? shown));
      drawn = shown;
      size = area;
    };

    const near = new IntersectionObserver(
      ([entry]) => {
        cancelAnimationFrame(frame);
        if (entry.isIntersecting) frame = requestAnimationFrame(tick);
        else shown = null;
      },
      { rootMargin: "25% 0px" },
    );
    near.observe(node);
    return () => {
      near.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [ref]);
}
