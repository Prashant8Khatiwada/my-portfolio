import React, { useEffect, useRef } from "react";
import { useTheme } from "../../context/ThemeContext";
import { prefersStill } from "../../hooks/useScrub";

const COUNT = 260;

/** A night sky turning around him, each star drawing its trail as in a long exposure. Scrolling flies through it, and now and then a star falls. */
function Stars() {
  const canvas = useRef(null);

  useEffect(() => {
    const node = canvas.current;
    const pen = node.getContext("2d");
    const still = prefersStill();
    // Distance from the centre (0 to 1), angle, size, twinkle offset.
    const stars = Array.from({ length: COUNT }, (_, i) => ({
      r: Math.sqrt(Math.random()),
      a: Math.random() * Math.PI * 2,
      size: 1.3 + Math.random() ** 3 * 3.2,
      trail: 0.05 + Math.random() * 0.28,
      phase: Math.random() * 6,
      color: i % 7 ? "#f4efe6" : "#ffb11b",
    }));
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;
    let scroll = window.scrollY;
    let speed = 0;
    let falling = null;
    let nextFall = 1200;

    const draw = (now) => {
      const dt = last ? Math.min(now - last, 50) : 0;
      last = now;
      speed += ((window.scrollY - scroll) / window.innerHeight - speed) * 0.15;
      scroll = window.scrollY;
      const cx = width / 2;
      const cy = height - Math.min(width, height) * 0.45;
      const reach = Math.hypot(width / 2, Math.max(cy, height - cy));

      pen.clearRect(0, 0, width, height);
      pen.lineCap = "round";
      stars.forEach((star) => {
        star.a += dt * 0.00007;
        star.r *= 1 + dt * 0.00002 + speed * 0.5;
        if (star.r > 1) star.r = 0.08 + Math.random() * 0.2;
        if (star.r < 0.06) star.r = 0.7 + Math.random() * 0.3;
        const tail = star.r * (1 - Math.max(-0.5, Math.min(speed * 3, 0.5)));
        const x = Math.cos(star.a) * reach;
        const y = Math.sin(star.a) * reach;
        const shown = Math.min(1, (star.r - 0.06) * 8);
        pen.strokeStyle = star.color;
        pen.lineWidth = star.size * 0.6;
        pen.globalAlpha = shown * 0.2;
        pen.beginPath();
        pen.arc(cx, cy, star.r * reach, star.a - star.trail, star.a);
        pen.stroke();
        pen.globalAlpha = shown * (0.7 + 0.3 * Math.sin(now / 600 + star.phase));
        pen.lineWidth = star.size;
        pen.beginPath();
        pen.moveTo(cx + x * tail, cy + y * tail);
        pen.lineTo(cx + x * star.r + 0.01, cy + y * star.r);
        pen.stroke();
      });

      if (!falling && now > nextFall) {
        falling = { x: width * (0.15 + Math.random() * 0.8), y: height * Math.random() * 0.35, from: now };
      }
      if (falling) {
        const t = (now - falling.from) / 900;
        const x = falling.x - t * 420;
        const y = falling.y + t * 210;
        pen.strokeStyle = "#f4efe6";
        // Thin at the tail, bright at the head.
        for (let i = 0; i < 12; i += 1) {
          pen.globalAlpha = Math.max(0, Math.sin(Math.PI * Math.min(t, 1)) * (1 - i / 12));
          pen.lineWidth = 2.6 * (1 - i / 14);
          pen.beginPath();
          pen.moveTo(x + i * 12, y - i * 6);
          pen.lineTo(x + (i + 1) * 12, y - (i + 1) * 6);
          pen.stroke();
        }
        if (t >= 1) {
          falling = null;
          nextFall = now + 2200 + Math.random() * 3500;
        }
      }
      if (!still) frame = requestAnimationFrame(draw);
    };

    const fit = new ResizeObserver(() => {
      const scale = Math.min(window.devicePixelRatio, 2);
      width = node.clientWidth;
      height = node.clientHeight;
      node.width = width * scale;
      node.height = height * scale;
      pen.setTransform(scale, 0, 0, scale, 0, 0);
      if (still) draw(0);
    });
    fit.observe(node);
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = 0;
      scroll = window.scrollY;
      if (entry.isIntersecting && !still) frame = requestAnimationFrame(draw);
    });
    seen.observe(node);
    return () => {
      fit.disconnect();
      seen.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 w-full h-full" />;
}

/** Night only. By day the hero is plain marigold. */
export default function HeroSky() {
  const { theme } = useTheme();
  return theme === "dark" ? <Stars /> : null;
}
