import React, { useEffect, useRef } from "react";

// Width given to each letter, 75-125. The average stays near 100, so the line keeps its length.
export function letterWidths(count, focus) {
  const pull = Array.from({ length: count }, (_, i) =>
    Math.exp(-(((i + 0.5) / count - focus) ** 2) / 0.035),
  );
  const mean = pull.reduce((a, b) => a + b, 0) / count;
  return pull.map((p) => Math.min(125, Math.max(75, 100 + (p - mean) * 75)));
}

/** One line of type that fills its container and swells under the pointer. maxHeight is a share of the window's height. */
export default function ElasticText({ letters, className = "", maxHeight = Infinity }) {
  const ref = useRef(null);

  useEffect(() => {
    const row = ref.current;
    const spans = [...row.children];
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const current = spans.map(() => 75);
    let pointer = null;
    let lastMove = 0;
    let frame = 0;

    const apply = (focus, ease) =>
      letterWidths(spans.length, focus).forEach((target, i) => {
        current[i] += (target - current[i]) * ease;
        spans[i].style.fontStretch = `${current[i].toFixed(1)}%`;
      });

    const fit = () => {
      const before = spans.map((s) => s.style.fontStretch);
      spans.forEach((s) => (s.style.fontStretch = "102%"));
      row.style.fontSize = "100px";
      const width = spans.reduce((sum, s) => sum + s.getBoundingClientRect().width, 0);
      row.style.fontSize = `${Math.min((row.clientWidth / width) * 100, maxHeight * window.innerHeight)}px`;
      spans.forEach((s, i) => (s.style.fontStretch = before[i]));
    };

    const tick = (now) => {
      const idle = pointer === null || now - lastMove > 2500;
      apply(idle ? 0.5 + 0.45 * Math.sin(now / 1400) : pointer, idle ? 0.04 : 0.14);
      frame = requestAnimationFrame(tick);
    };
    const onMove = (e) => {
      const box = row.getBoundingClientRect();
      pointer = (e.clientX - box.left) / box.width;
      lastMove = performance.now();
    };

    // Tilting a phone does what moving the mouse does, where the browser allows it.
    let held = null;
    const onTilt = ({ gamma }) => {
      if (gamma === null || (held !== null && Math.abs(gamma - held) < 2)) return;
      held = gamma;
      pointer = Math.min(1, Math.max(0, 0.5 + gamma / 50));
      lastMove = performance.now();
    };

    fit();
    // The webfont can arrive after the first measurement.
    document.fonts?.addEventListener("loadingdone", fit);
    window.addEventListener("resize", fit);

    if (still) {
      apply(0.3, 1);
      return () => {
        window.removeEventListener("resize", fit);
        document.fonts?.removeEventListener("loadingdone", fit);
      };
    }

    const visible = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(tick);
    });
    visible.observe(row);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("deviceorientation", onTilt);
    return () => {
      cancelAnimationFrame(frame);
      visible.disconnect();
      window.removeEventListener("resize", fit);
      document.fonts?.removeEventListener("loadingdone", fit);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("deviceorientation", onTilt);
    };
  }, [letters, maxHeight]);

  return (
    <div ref={ref} aria-hidden="true" className={`elastic ${className}`}>
      {letters.map((letter, i) => (
        <span key={i}>{letter}</span>
      ))}
    </div>
  );
}
