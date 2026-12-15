import React, { useState } from "react";
import { letterWidths } from "./ElasticText";

const LINES = [[..."PRASHANT"], [..."KHATIWADA"]];

/** The name in the hero's stretching letters: one line swells as the other narrows, and hovering swaps them. */
export default function Logo() {
  const [swapped, setSwapped] = useState(false);
  return (
    <a
      href="#home"
      className="logo"
      aria-label="Prashant Khatiwada, back to the start"
      onPointerEnter={() => setSwapped(true)}
      onPointerLeave={() => setSwapped(false)}
    >
      {LINES.map((letters, line) => {
        const widths = letterWidths(letters.length, (line === 0) !== swapped ? 0.02 : 0.98);
        return (
          <span key={line} aria-hidden="true">
            {letters.map((letter, i) => (
              <span key={i} style={{ fontStretch: `${widths[i].toFixed(1)}%`, transitionDelay: `${i * 18}ms` }}>{letter}</span>
            ))}
          </span>
        );
      })}
    </a>
  );
}
