import React, { useState } from "react";
import { prefersStill } from "../../hooks/useScrub";

/** Runs the page backwards to the top. Any touch, wheel or key stops it. */
export function rewind(duration = 1900) {
  const from = window.scrollY;
  const started = performance.now();
  const stops = ["wheel", "touchstart", "keydown"];
  let frame = 0;
  const stop = () => {
    cancelAnimationFrame(frame);
    stops.forEach((type) => window.removeEventListener(type, stop));
  };
  const step = (now) => {
    const t = Math.min((now - started) / duration, 1);
    const eased = t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2;
    window.scrollTo({ top: from * (1 - eased), behavior: "instant" });
    if (t === 1) {
      stop();
      document.querySelector(".logo")?.focus({ preventScroll: true });
    } else frame = requestAnimationFrame(step);
  };
  stops.forEach((type) => window.addEventListener(type, stop, { passive: true }));
  frame = requestAnimationFrame(step);
}

/** A mountain to climb: the route draws itself to the flag, then the whole page rewinds. */
export default function BackToTop() {
  const [climbing, setClimbing] = useState(false);

  const climb = (e) => {
    if (prefersStill()) return; // the plain link jumps there
    e.preventDefault();
    if (climbing) return;
    setClimbing(true);
    setTimeout(() => {
      rewind();
      setClimbing(false);
    }, 650);
  };

  return (
    <a href="#home" onClick={climb} data-climbing={climbing || undefined} className="summit">
      <svg viewBox="0 0 440 190" aria-hidden="true">
        <path fill="currentColor" d="M0 190 78 118l34 22L228 34l58 62 34-24L440 190Z" />
        <path className="summit-snow" d="m228 34-41 38 18 9 16-13 15 17 13-14 16 3Z" />
        <path className="summit-route" pathLength="1" d="M84 138C120 146 150 112 190 116S262 124 256 98 200 92 206 74 246 66 240 52 226 44 228 34" />
        <g className="summit-flag">
          <path d="M228 36V2" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
          <path className="summit-cloth" d="M230 3l32 9-32 10Z" />
        </g>
      </svg>
      <span>Back to the top</span>
    </a>
  );
}
