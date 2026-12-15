import React, { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useTheme } from "../../hooks/useTheme";
import { prefersStill } from "../../hooks/useScrub";

/** A small sky over the mountains. The sun sets as the moon rises, and the new colours flood out from it. */
export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const button = useRef(null);
  const dark = theme === "dark";
  // Counted in half turns, so the wheel always rolls forwards.
  const [turns, setTurns] = useState(dark ? 1 : 0);
  if ((turns % 2 === 1) !== dark) setTurns(turns + 1);

  const change = () => {
    const apply = () => flushSync(toggleTheme);
    if (!document.startViewTransition || prefersStill()) return apply();

    const box = button.current.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const root = document.documentElement.style;
    root.setProperty("--flood-x", `${x}px`);
    root.setProperty("--flood-y", `${y}px`);
    root.setProperty("--flood-r", `${Math.hypot(Math.max(x, window.innerWidth - x), window.innerHeight - y)}px`);
    // Repainting the whole page is slow on weak phones, so let the button show its press first.
    // A second click cuts the first one short, which rejects its promise.
    return requestAnimationFrame(() => setTimeout(() => document.startViewTransition(apply).ready.catch(() => {})));
  };

  return (
    <button ref={button} type="button" onClick={change} data-theme-toggle="" role="switch" aria-checked={dark} aria-label="Night colours" className="sky-toggle">
      <svg viewBox="0 0 76 42" aria-hidden="true">
        <clipPath id="sky-dome">
          <path d="M2 40V38a36 36 0 0 1 72 0v2Z" />
        </clipPath>
        <g clipPath="url(#sky-dome)">
          <rect className="sky-air" width="76" height="42" />
          <g className="sky-stars">
            <circle cx="17" cy="23" r="1.3" />
            <circle cx="26" cy="11" r="1.1" />
            <circle cx="55" cy="12" r="1.4" />
            <circle cx="62" cy="24" r="1" />
          </g>
          <g className="sky-wheel" style={{ transform: `rotate(${turns * 180}deg)` }}>
            <circle cx="38" cy="16" r="8.5" fill="#ffb11b" />
            <path fill="#fff3dc" d="M43 58.5a8.5 8.5 0 1 0 3 12a7 7 0 0 1-3-12Z" />
          </g>
          <path className="sky-far" d="M-2 42 16 25l9 8 12-13 13 14 9-8 19 16Z" />
          <path className="sky-near" d="M-2 44 13 34l10 6 16-9 14 9 10-6 15 10Z" />
        </g>
        <path d="M2 40V38a36 36 0 0 1 72 0v2Z" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
